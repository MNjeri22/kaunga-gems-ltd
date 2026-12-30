import { createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import next from "next";
import { checkPublication, dispatchPublication, publicationRecord } from "./marketplace-publishing.mjs";

const contract = JSON.parse(readFileSync(new URL("./platform-contract.json", import.meta.url), "utf8"));
const dev = process.argv.includes("--dev");
const origin = new URL(process.env.KAUNGA_ORIGIN ?? ("https://" + process.env.RENDER_EXTERNAL_HOSTNAME)).origin;
const supabase = new URL(process.env.SUPABASE_URL);
const project = supabase.origin;
const publicKey = process.env.SUPABASE_AUTH_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const githubToken = process.env.KAUNGA_GITHUB_ACTIONS_TOKEN;
const port = Number(process.env.PORT ?? new URL(origin).port) || 3000;
const local = dev && new URL(origin).hostname === "localhost";
const cookieName = local ? "kaunga_session" : "__Host-kaunga_session";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const reference = /^[a-z0-9-]{1,40}$/i;

if (!publicKey || !serviceKey || supabase.protocol !== "https:" || (!local && !origin.startsWith("https://"))
    || process.env.NEXT_PUBLIC_KAUNGA_PLATFORM !== "true" || process.env.GITHUB_PAGES === "true") {
  throw new Error("Configure the platform environment and HTTPS origin before starting the server.");
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(data));
}

async function requestBody(request) {
  if (!request.headers["content-type"]?.startsWith("application/json")) throw new HttpError(415, "Send JSON.");
  const buffers = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 24000) {
      request.resume();
      throw new HttpError(413, "The submission is too large.");
    }
    buffers.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(buffers).toString("utf8"));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new HttpError(400, "Use a valid submission.");
  }
}

function providerHeaders(key, token) {
  const bearer = token ?? (key.startsWith("eyJ") ? key : null);
  return { apikey: key, ...(bearer ? { Authorization: "Bearer " + bearer } : {}) };
}

async function service(path, { method = "GET", body, token, auth = false } = {}) {
  const key = auth ? publicKey : serviceKey;
  const response = await fetch(project + path, {
    method,
    signal: AbortSignal.timeout(12000),
    headers: {
      ...providerHeaders(key, token),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    if (auth && response.status < 500) throw new HttpError(response.status === 429 ? 429 : 401, "Sign-in or verification failed. Check your details and try again.");
    if (response.status === 409) throw new HttpError(409, "This operation conflicts with an existing record. Refresh and try again.");
    if (response.status === 400) throw new HttpError(400, "The record was rejected. Review the required fields and status.");
    throw new HttpError(502, "The service is temporarily unavailable.");
  }
  if (response.status === 204) return null;
  const raw = await response.text();
  return raw ? JSON.parse(raw) : null;
}

function database(table, filters = {}, options) {
  return service("/rest/v1/kaunga_" + table + "?" + new URLSearchParams(filters), options);
}

function string(body, name, max, required = false) {
  const value = body[name] ?? "";
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new HttpError(400, "Check the " + name.replaceAll("_", " ") + " field.");
  }
  return value.trim();
}

function validEmail(body) {
  const email = string(body, "email", 254, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  return email;
}

function secureCookie(token, lifetime) {
  return cookieName + "=" + token + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + lifetime + (local ? "" : "; Secure");
}

function sessionToken(request) {
  const raw = request.headers.cookie?.split(";").map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  if (!raw || raw.length > 10000 || !/^[\w.-]+$/.test(raw)) throw new HttpError(401, "Sign in to continue.");
  return raw;
}

async function rate(request, route, max, seconds, secondKey = "") {
  const address = request.socket.remoteAddress ?? "unknown";
  const key = createHash("sha256").update(route + "|" + address + "|" + secondKey).digest("hex");
  const allowed = await service("/rest/v1/rpc/kaunga_allow", { method: "POST", body: { p_key: key, p_max: max, p_seconds: seconds } });
  if (!allowed) throw new HttpError(429, "Too many requests. Please try again later.");
}

async function session(request, requireAdmin = false) {
  const token = sessionToken(request);
  const user = await service("/auth/v1/user", { auth: true, token });
  const [account] = await database("users", { user_id: "eq." + user.id, active: "eq.true", select: "role" });
  if (!account) throw new HttpError(403, "This account does not have Kaunga access.");
  // The Auth service has already validated this exact token. Read its assurance claim for the first-party session.
  let assurance = "";
  try {
    assurance = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).aal;
  } catch {
    throw new HttpError(401, "Sign in again to continue.");
  }
  const factors = (user.factors ?? []).filter((factor) => factor.factor_type === "totp" && factor.status === "verified");
  if (requireAdmin && (account.role !== "administrator" || assurance !== "aal2" || !factors.length)) {
    throw new HttpError(403, "Administrator access requires a verified authenticator code.");
  }
  return { token, user, role: account.role, assurance, factors };
}

function storeSession(response, data) {
  if (typeof data?.access_token !== "string" || !/^[\w.-]+$/.test(data.access_token)) throw new HttpError(502, "Sign-in could not be completed.");
  response.setHeader("Set-Cookie", secureCookie(data.access_token, Math.min(Number(data.expires_in) || 900, 900)));
}

async function authentication(request, response, route, input) {
  if (route === "/session") {
    const { user, role, assurance, factors } = await session(request);
    return send(response, 200, { email: user.email, role, assurance, factors: factors.map(({ id }) => id) });
  }
  if (route === "/sign-out") {
    response.setHeader("Set-Cookie", secureCookie("", 0));
    try {
      await service("/auth/v1/logout?scope=local", { auth: true, method: "POST", token: sessionToken(request) });
    } catch {
      // The browser session still ends if the provider token is missing or expired.
    }
    return send(response, 200, {});
  }
  if (route === "/sign-in") {
    const email = validEmail(input);
    await rate(request, route, 25, 900);
    await rate(request, route, 6, 900, email);
    const password = input.password;
    if (typeof password !== "string" || password.length < 1 || password.length > 256) throw new HttpError(400, "Enter your password.");
    const signedIn = await service("/auth/v1/token?grant_type=password", {
      method: "POST", auth: true, body: { email, password },
    });
    if (!(await database("users", { user_id: "eq." + signedIn.user.id, active: "eq.true", select: "role" })).length) {
      throw new HttpError(403, "This account does not have Kaunga access.");
    }
    storeSession(response, signedIn);
    return send(response, 200, {});
  }

  const { token, role, factors, assurance } = await session(request);
  await rate(request, route, 8, 900);
  if (route === "/mfa-enrol") {
    if (role !== "administrator" || factors.length || assurance === "aal2") throw new HttpError(403, "An authenticator is already configured or enrolment is unavailable.");
    const factor = await service("/auth/v1/factors", { auth: true, token, method: "POST", body: { factor_type: "totp", issuer: "Kaunga & Son Gems Ltd" } });
    return send(response, 201, { id: factor.id, secret: factor.totp.secret });
  }
  const id = string(input, "factor", 36, true);
  const code = string(input, "code", 6, true);
  if (!uuid.test(id) || !/^\d{6}$/.test(code)) throw new HttpError(400, "Enter the six-digit code from your authenticator.");
  const challenge = await service("/auth/v1/factors/" + id + "/challenge", { auth: true, token, method: "POST", body: {} });
  const verified = await service("/auth/v1/factors/" + id + "/verify", { auth: true, token, method: "POST", body: { challenge_id: challenge.id, code } });
  storeSession(response, verified);
  send(response, 200, {});
}

async function submitEnquiry(request, response, input) {
  await rate(request, "enquiry", 120, 3600);
  const category = string(input, "category", 30, true);
  if (!Object.hasOwn(contract.categories, category) || input.consent !== "on" || input.website) {
    throw new HttpError(400, "Select a category and confirm you agree to enquiry follow-up.");
  }
  const email = validEmail(input);
  await rate(request, "enquiry-contact", 8, 3600, email);
  const details = Object.fromEntries(contract.enquiryDetailFields.map((field) => [field, string(input, field, 400)]).filter(([, value]) => value));
  const [saved] = await database("enquiries", { select: "reference" }, { method: "POST", body: {
    category, details, email, name: string(input, "name", 120, true),
    organisation: string(input, "organisation", 160), country: string(input, "country", 100, true),
    telephone: string(input, "telephone", 45), description: string(input, "description", 4000, true),
  } });
  send(response, 201, saved);
}

async function documents(request, response, route) {
  const { user, role, assurance } = await session(request);
  if (role !== "investor" && (role !== "administrator" || assurance !== "aal2")) throw new HttpError(403, "This account does not have investor document access.");
  const grants = await database("document_access", { user_id: "eq." + user.id, select: "document_id" });
  const ids = grants.map(({ document_id }) => document_id);
  if (route === "/documents") {
    const rows = ids.length ? await database("documents", { id: "in.(" + ids.join(",") + ")", cleared_for_access: "eq.true", select: "id,title", order: "title.asc" }) : [];
    return send(response, 200, rows);
  }
  const id = route.slice("/documents/".length);
  if (!ids.includes(id)) throw new HttpError(404, "Document unavailable.");
  const [document] = await database("documents", { id: "eq." + id, cleared_for_access: "eq.true", select: "storage_path" });
  if (!document) throw new HttpError(404, "Document unavailable.");
  const path = document.storage_path.split("/").map(encodeURIComponent).join("/");
  const file = await fetch(project + "/storage/v1/object/authenticated/kaunga-restricted/" + path, {
    headers: providerHeaders(serviceKey),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!file.ok) throw new HttpError(404, "Document unavailable.");
  await database("events", {}, { method: "POST", body: { actor: user.id, table_name: "kaunga_documents", record_id: id, state: "Downloaded" } });
  response.writeHead(200, { "Content-Type": "application/pdf", "Content-Disposition": "attachment; filename=kaunga-document.pdf", "Cache-Control": "no-store" });
  response.end(Buffer.from(await file.arrayBuffer()));
}

function listingFacts(input) {
  const facts = Object.fromEntries(contract.listingFields.map((field) => [field, string(input, field, field === "specification" ? 2500 : 120, field === "name")]).filter(([, value]) => value));
  if (facts.availability && !contract.availability.includes(facts.availability)) throw new HttpError(400, "Select a supported availability.");
  const images = string(input, "images", 600).split(/\r?\n/).map((path) => path.trim()).filter(Boolean);
  if (images.length > 6 || images.some((path) => !/^\/(?!\/)[A-Za-z0-9/_-]+\.(webp|png|jpg|jpeg|avif)$/i.test(path))) throw new HttpError(400, "Use up to six approved local image paths.");
  if (images.length) facts.images = images;
  return facts;
}

function essentialReadFilters(url) {
  const page = url.searchParams.get("page") ?? "0";
  if (!/^\d{1,4}$/.test(page)) throw new HttpError(400, "Invalid page.");
  return { limit: "50", offset: String(Number(page) * 50) };
}

async function updateListing(id, updatedAt, changes) {
  const [row] = await database("listings", { id: "eq." + id, updated_at: "eq." + updatedAt }, { method: "PATCH", body: changes });
  if (!row) throw new HttpError(409, "The listing changed. Refresh before editing it again.");
  return row;
}

async function publishListing(id, updatedAt, target, actor) {
  if (!githubToken) throw new HttpError(503, "GitHub Pages publishing has not been connected.");
  const [listing] = await database("listings", { id: "eq." + id, updated_at: "eq." + updatedAt });
  if (!listing) throw new HttpError(409, "The listing changed. Refresh before editing it again.");
  if (listing.publication && (listing.publication.status !== "failed" || listing.publication.target !== target)) {
    throw new HttpError(409, "Check or retry the current publication before making another change.");
  }
  let payload = id;
  if (target === "Published" && listing.state === "Approved") {
    try { payload = JSON.stringify(publicationRecord(listing)); }
    catch (error) { throw new HttpError(400, error.message); }
  } else if (listing.state !== "Published" || !["Draft", "Archived"].includes(target)) {
    throw new HttpError(400, "Approve a listing before publishing, or select a published listing to remove.");
  }
  const publication = { request: randomUUID(), target, status: "pending" };
  const claimed = await updateListing(id, updatedAt, { publication, updated_by: actor });
  let outcome;
  try { outcome = await dispatchPublication(githubToken, publication, payload); }
  catch { return claimed; }
  return updateListing(id, claimed.updated_at, { publication: { ...publication, ...outcome }, updated_by: actor });
}

async function refreshPublication(id, actor) {
  if (!githubToken) throw new HttpError(503, "GitHub Pages publishing has not been connected.");
  const [listing] = await database("listings", { id: "eq." + id });
  if (!listing?.publication) throw new HttpError(404, "No publication request was found.");
  let publication;
  try { publication = await checkPublication(githubToken, listing.publication); }
  catch { throw new HttpError(502, "GitHub Pages status is temporarily unavailable. Check again shortly."); }
  const changes = publication.status === "succeeded"
    ? { state: publication.target, publication: null, updated_by: actor }
    : { publication, updated_by: actor };
  return updateListing(id, listing.updated_at, changes);
}

async function administration(request, response, route, url, input) {
  const { user } = await session(request, true);
  const [, , table, id, operation, excess] = route.split("/");
  if (excess !== undefined) throw new HttpError(404, "Unknown section.");
  if (operation) {
    if (request.method !== "POST" || table !== "listings" || operation !== "publication" || !reference.test(id)) {
      throw new HttpError(404, "Unknown operation.");
    }
    await rate(request, "publication-status", 30, 60, user.id);
    return send(response, 200, await refreshPublication(id, user.id));
  }
  if (!["enquiries", "listings", "events", "documents", "users", "document_access"].includes(table)) throw new HttpError(404, "Unknown section.");
  if (request.method === "GET" && !id) {
    const order = table === "events" ? "happened_at.desc" : ["enquiries", "listings", "documents"].includes(table) ? "created_at.desc" : undefined;
    const results = await database(table, { ...essentialReadFilters(url), ...(order ? { order } : {}) });
    return send(response, 200, results);
  }
  if (request.method === "POST" && table === "listings" && !id) {
    const listingId = string(input, "id", 40, true);
    const material = string(input, "material", 10, true);
    if (!reference.test(listingId) || !["gold", "gemstones"].includes(material)) throw new HttpError(400, "Enter a valid listing reference and material.");
    const [saved] = await database(table, {}, { method: "POST", body: { id: listingId, material, facts: listingFacts(input), updated_by: user.id } });
    return send(response, 201, saved);
  }
  if (request.method === "POST" && table === "document_access" && !id) {
    const documentId = string(input, "document_id", 36, true);
    const userId = string(input, "user_id", 36, true);
    if (!uuid.test(documentId) || !uuid.test(userId)) throw new HttpError(400, "Enter valid document and user identifiers.");
    const action = input.action === "revoke" ? "revoked" : "granted";
    await service("/rest/v1/rpc/kaunga_set_document_access", { method: "POST", body: { p_document: documentId, p_user: userId, p_actor: user.id, p_revoke: action === "revoked" } });
    return send(response, 200, { action });
  }
  if (request.method !== "PATCH" || !id || !["enquiries", "listings"].includes(table)) throw new HttpError(405, "Operation unavailable.");
  if (!(table === "listings" ? reference : uuid).test(id)) throw new HttpError(400, "Invalid record reference.");
  const updatedAt = string(input, "updated_at", 45, true);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(updatedAt) || !Number.isFinite(Date.parse(updatedAt))) throw new HttpError(400, "Invalid record version.");

  let changes = { updated_by: user.id };
  if (table === "enquiries") {
    const status = string(input, "status", 30, true);
    if (!contract.statuses.includes(status)) throw new HttpError(400, "Select a valid enquiry status.");
    changes = { ...changes, status, assigned_to: string(input, "assigned_to", 120), internal_notes: string(input, "internal_notes", 4000), follow_up: string(input, "follow_up", 2000) };
  } else {
    const state = string(input, "state", 30, true);
    if (!contract.listingStatuses.includes(state)) throw new HttpError(400, "Select a valid publication status.");
    const [current] = await database("listings", { id: "eq." + id, updated_at: "eq." + updatedAt, select: "state,publication" });
    if (!current) throw new HttpError(409, "The listing changed. Refresh before editing it again.");
    if (state === "Published" || current.state === "Published") {
      return send(response, 200, await publishListing(id, updatedAt, state, user.id));
    }
    if (current.publication) throw new HttpError(409, "Check or retry the current publication first.");
    changes = { ...changes, state };
    if (state === "Draft" && input.name !== undefined) changes.facts = listingFacts(input);
  }
  const [saved] = await database(table, { id: "eq." + id, updated_at: "eq." + updatedAt }, { method: "PATCH", body: changes });
  if (!saved) throw new HttpError(409, "This record changed. Refresh before editing it again.");
  send(response, 200, saved);
}

async function api(request, response, url) {
  const route = url.pathname.slice((base + "/api").length).replace(/\/$/, "");
  const method = request.method;
  if (method !== "GET" && request.headers.origin !== origin) throw new HttpError(403, "Use the Kaunga website to submit this request.");
  const input = method === "POST" || method === "PATCH" ? await requestBody(request) : {};
  if (method === "GET" && route === "/health") return send(response, 200, { status: "ok" });
  if (method === "POST" && route === "/enquiries") return submitEnquiry(request, response, input);
  if (method === "POST" && route === "/newsletter") {
    await rate(request, route, 5, 3600);
    if (input.consent !== "on") throw new HttpError(400, "Confirm that you agree to receive updates.");
    await service("/rest/v1/rpc/kaunga_subscribe", { method: "POST", body: { p_email: validEmail(input) } });
    return send(response, 200, {});
  }
  if (method === "GET" && (route === "/documents" || route.startsWith("/documents/"))) return documents(request, response, route);
  if (route.startsWith("/admin/")) return administration(request, response, route, url, input);
  if ((method === "GET" && route === "/session") || (method === "POST" && ["/sign-in", "/sign-out", "/mfa-enrol", "/mfa-verify"].includes(route))) {
    return authentication(request, response, route, input);
  }
  throw new HttpError(404, "This operation is unavailable.");
}

const app = next({ dev, hostname: "localhost", port });
await app.prepare();
const handle = app.getRequestHandler();
createServer(async (request, response) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (!local) response.setHeader("Strict-Transport-Security", "max-age=31536000");
  try {
    const url = new URL(request.url, origin);
    const embeddedEnquiry = [base + "/enquiry", base + "/enquiry/"].includes(url.pathname);
    if (!embeddedEnquiry) response.setHeader("X-Frame-Options", "DENY");
    const ancestors = embeddedEnquiry ? "https://mnjeri22.github.io" : "'none'";
    response.setHeader("Content-Security-Policy", "frame-ancestors " + ancestors + "; object-src 'none'; base-uri 'self'; form-action 'self' https://docs.google.com; frame-src https://docs.google.com");
    if (url.pathname.startsWith(base + "/api/")) await api(request, response, url);
    else await handle(request, response);
  } catch (error) {
    if (response.headersSent) return response.destroy();
    if (!(error instanceof HttpError)) console.error("Kaunga service request failed:", error.name);
    send(response, error instanceof HttpError ? error.status : 500, error instanceof HttpError ? { error: error.message } : { error: "The service is temporarily unavailable." });
  }
}).listen(port, process.env.HOST ?? (local ? "127.0.0.1" : "0.0.0.0"), () => console.log("Kaunga platform ready on port", port));
