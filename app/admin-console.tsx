"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import contract from "./platform-contract.json";
import { sitePath } from "./site-path";
import "./admin.css";

type Session = { email: string; role: string; assurance: string; factors: string[] };
type Row = Record<string, unknown> & { id: string };
type Enquiry = Row & { category: keyof typeof contract.categories; description: string; status: string; updated_at: string; details: Record<string, string> };
type Listing = Row & { state: string; publication?: { status: string; target: string; run?: number } | null; material: string; facts: Record<string, string | string[]>; updated_at: string };
const panels = {
  enquiries: { label: "Enquiries", title: "Commercial enquiries", description: "Review incoming requests, assign follow-up, and update their status." },
  listings: { label: "Inventory", title: "Inventory and gold opportunities", description: "Create drafts, review details, and publish approved listings to the website." },
  documents: { label: "Documents", title: "Restricted documents", description: "Manage access to approved investor documents." },
  users: { label: "Accounts", title: "Account access", description: "Review administrator and investor accounts." },
  events: { label: "Audit and follow-up", title: "Audit and follow-up", description: "Review recorded listing and enquiry activity." },
} as const;
type Panel = keyof typeof panels;
type Result = { panel: Panel; page: number; revision: number; rows: Row[]; error?: string };
type Save = (path: string, method: string, data: Record<string, unknown>) => Promise<void>;
const noRows: Row[] = [];

function kenyaDate(value: unknown) {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) return "";
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" }).format(new Date(value));
}

function StatusBadge({ text }: { text: string }) {
  const tone = ["Received", "Approved", "Qualified", "Published", "Completed"].includes(text) ? "active"
    : ["Under Review", "Verification Pending", "Negotiation", "Publishing"].includes(text) ? "pending"
    : ["Declined", "Publication failed"].includes(text) ? "attention" : "neutral";
  return <span className="admin-badge" data-tone={tone}>{text}</span>;
}

async function api<T>(path: string, method = "GET", data?: Record<string, unknown>, signal?: AbortSignal) {
  const response = await fetch(sitePath("/api/" + path), {
    method,
    signal,
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result as T;
}

function display(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : typeof value === "boolean" ? (value ? "Yes" : "No") : "";
}

function formData(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}

function useSession() {
  const [session, setSession] = useState<Session>();
  const [pending, setPending] = useState(true);

  const load = useCallback(() => {
    setPending(true);
    return api<Session>("session").then(setSession).catch(() => setSession(undefined)).finally(() => setPending(false));
  }, []);

  useEffect(() => { void load(); }, [load]);
  return { session, pending, load };
}

function SignIn({ load }: { load: () => Promise<void> }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    const data = formData(event);
    setBusy(true);
    setStatus("");
    try {
      await api("sign-in", "POST", data);
      await load();
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <form className="resource-form platform-panel" onSubmit={submit}>
    <h2>Sign in</h2>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    <button className="resource-button" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    {status && <p role="status">{status}</p>}
  </form>;
}

function SignOut({ load }: { load: () => Promise<void> }) {
  const [status, setStatus] = useState("");
  return <div><button className="resource-button" onClick={() => void api("sign-out", "POST", {}).then(load).catch((error: Error) => setStatus(error.message))}>Sign out</button>
    {status && <p role="status">{status}</p>}
  </div>;
}

function Authenticator({ session, load }: { session: Session; load: () => Promise<void> }) {
  const [factor, setFactor] = useState<{ id: string; secret: string }>();
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const factorId = session.factors[0] ?? factor?.id;

  async function perform(action: () => Promise<void>) {
    setPending(true);
    setStatus("");
    try { await action(); } catch (error) { setStatus((error as Error).message); }
    finally { setPending(false); }
  }

  return <section className="platform-panel">
    <h2>Verify administrator access</h2>
    {!factorId && <button className="resource-button" disabled={pending} onClick={() => void perform(async () => setFactor(await api("mfa-enrol", "POST", {})))}>Set up authenticator</button>}
    {factor && <p>Add this setup key privately in an authenticator app <strong>{factor.secret}</strong></p>}
    {factorId && <form className="resource-form" onSubmit={(event) => {
      const data = formData(event);
      void perform(async () => { await api("mfa-verify", "POST", { ...data, factor: factorId }); await load(); });
    }}>
      <label>Six-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" /></label>
      <button className="resource-button" disabled={pending}>Verify code</button>
    </form>}
    {status && <p role="status">{status}</p>}
  </section>;
}

function ListingEditor({ listing, save, busy }: { listing?: Listing; save: Save; busy: boolean }) {
  const [state, setState] = useState(listing?.state ?? "Draft");
  const editable = !listing || listing.state === "Draft" && state === "Draft";
  if (listing?.publication) {
    const { status, target, run } = listing.publication;
    return <div className="platform-stack">
      <p>{status === "failed" ? "GitHub Pages did not confirm the release. Retry this publication or check the run." : "Waiting for GitHub Pages to confirm this publication."}</p>
      <div className="platform-controls">
        <button type="button" disabled={busy} onClick={() => void save("admin/listings/" + listing.id + "/publication", "POST", {})}>Check publication</button>
        {status === "failed" && <button type="button" disabled={busy} onClick={() => void save("admin/listings/" + listing.id, "PATCH", { state: target, updated_at: listing.updated_at })}>Retry publication</button>}
        {run && <a href={"https://github.com/MNjeri22/kaunga-gems-ltd/actions/runs/" + run} target="_blank" rel="noopener noreferrer">View deployment</a>}
      </div>
    </div>;
  }
  const allowed = !listing ? ["Draft"] : listing.state === "Draft" ? ["Draft", "Approved", "Archived"] : listing.state === "Approved" ? ["Approved", "Published", "Draft", "Archived"] : listing.state === "Published" ? ["Published", "Draft", "Archived"] : ["Archived", "Draft"];
  const changesPublicSite = Boolean(listing && listing.state !== state && (listing.state === "Published" || state === "Published"));
  const action = !listing ? "Create draft" : state === "Published" && changesPublicSite ? "Publish to website" : changesPublicSite ? "Remove from website" : state === "Approved" && listing.state !== state ? "Approve listing" : "Save listing";
  return <form className="resource-form" onSubmit={(event) => {
    const data = formData(event);
    void save(listing ? "admin/listings/" + encodeURIComponent(listing.id) : "admin/listings", listing ? "PATCH" : "POST", { ...data, updated_at: listing?.updated_at, state });
  }}>
    {!listing && <div className="resource-form-grid">
      <label>Reference<input name="id" required maxLength={40} pattern="[A-Za-z0-9-]+" /></label>
      <label>Material<select name="material"><option value="gemstones">Gemstones</option><option value="gold">Gold</option></select></label>
    </div>}
    {listing && <label>Publication status<select value={state} onChange={(event) => setState(event.target.value)}>{allowed.map((value) => <option key={value}>{value}</option>)}</select></label>}
    {editable && <div className="resource-form-grid">
      {contract.listingFields.map((field) => <label key={field}>{field[0].toUpperCase() + field.slice(1)}
        {field === "availability" ? <select name={field} defaultValue={display(listing?.facts[field])}>
          <option value="">Choose availability</option>{contract.availability.map((value) => <option key={value}>{value}</option>)}
        </select> : field === "specification" ? <textarea name={field} maxLength={2500} defaultValue={display(listing?.facts[field])} />
          : <input name={field} defaultValue={display(listing?.facts[field])} maxLength={120} required={field === "name"} />}
      </label>)}
      <label>Approved image paths, one per line<textarea name="images" maxLength={600} defaultValue={Array.isArray(listing?.facts.images) ? listing.facts.images.join("\n") : ""} /></label>
    </div>}
    {listing && !editable && <dl className="catalogue-facts">
      {contract.listingFields.filter((key) => listing.facts[key]).map((key) => <div key={key} style={{ display: "contents" }}><dt>{key}</dt><dd>{display(listing.facts[key])}</dd></div>)}
    </dl>}
    {changesPublicSite && <label className="platform-check" key={state}>
      <input type="checkbox" required />
      <span>{state === "Published" ? "I confirm this listing is approved for public release." : "I confirm this listing should be removed from the public website."}</span>
    </label>}
    <button type="submit" className="resource-button" disabled={busy || listing?.state === state && !editable}>{action}</button>
  </form>;
}

function EnquiryEditor({ entry, save, busy }: { entry: Enquiry; save: Save; busy: boolean }) {
  return <div className="admin-enquiry-detail">
    <dl className="catalogue-facts">
      {["name", "organisation", "email", "country", "telephone", "created_at", "description"].filter((field) => entry[field]).map((field) => <div key={field} style={{ display: "contents" }}><dt>{field === "created_at" ? "Received" : field}</dt><dd>{field === "created_at" ? kenyaDate(entry[field]) : display(entry[field])}</dd></div>)}
      {Object.entries(entry.details).map(([field, value]) => <div key={field} style={{ display: "contents" }}><dt>{field}</dt><dd>{value}</dd></div>)}
    </dl>
    <form className="resource-form" onSubmit={(event) => void save("admin/enquiries/" + entry.id, "PATCH", { ...formData(event), updated_at: entry.updated_at })}>
      <label>Status<select name="status" defaultValue={entry.status}>{contract.statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Assigned representative<input name="assigned_to" maxLength={120} defaultValue={display(entry.assigned_to)} /></label>
      <label>Internal notes<textarea name="internal_notes" maxLength={4000} defaultValue={display(entry.internal_notes)} /></label>
      <label>Add a follow-up entry<textarea name="follow_up" maxLength={2000} placeholder="Record the action or outcome" /></label>
      <button className="resource-button" disabled={busy}>Save enquiry</button>
    </form>
  </div>;
}

function AdminRecord({ panel, row, save, busy }: { panel: Panel; row: Row; save: Save; busy: boolean }) {
  if (panel === "enquiries") {
    const entry = row as Enquiry;
    const category = contract.categories[entry.category];
    return <details className="admin-record">
      <summary>
        <span className="admin-record-label"><strong>{display(entry.name)}</strong><small>{display(entry.reference)}</small></span>
        <span className="admin-record-context">{category}<small>{kenyaDate(entry.created_at)}</small></span>
        <StatusBadge text={entry.status} />
      </summary>
      <div className="admin-record-detail"><EnquiryEditor key={entry.updated_at} entry={entry} save={save} busy={busy} /></div>
    </details>;
  }
  if (panel === "listings") {
    const listing = row as Listing;
    const status = listing.publication ? listing.publication.status === "failed" ? "Publication failed" : "Publishing" : listing.state;
    return <details className="admin-record">
      <summary>
        <span className="admin-record-label"><strong>{display(listing.facts.name)}</strong><small>{listing.id}</small></span>
        <span className="admin-record-context">{listing.material === "gold" ? "Gold" : "Gemstones"}<small>{kenyaDate(listing.updated_at)}</small></span>
        <StatusBadge text={status} />
      </summary>
      <div className="admin-record-detail"><ListingEditor key={listing.updated_at} listing={listing} save={save} busy={busy} /></div>
    </details>;
  }
  const heading = panel === "documents" ? display(row.title) : panel === "users" ? display(row.role) : display(row.state);
  return <article className="admin-record admin-record-detail">
    <h3>{heading}</h3>
    <dl className="catalogue-facts">
      {Object.entries(row).filter(([field, value]) => field !== "storage_path" && display(value)).map(([field, value]) => (
        <div style={{ display: "contents" }} key={field}><dt>{field.replaceAll("_", " ")}</dt><dd>{display(value)}</dd></div>
      ))}
    </dl>
  </article>;
}

export default function AdminConsole() {
  const { session, pending, load } = useSession();
  const [panel, setPanel] = useState<Panel>("enquiries");
  const [result, setResult] = useState<Result>();
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const access = session?.role === "administrator" && session.assurance === "aal2";
  const currentResult = result?.panel === panel && result.page === page ? result : undefined;
  const rows = currentResult?.rows ?? noRows;
  const loading = access && currentResult?.revision !== revision;
  const typeHasStatus = panel === "enquiries" || panel === "listings";
  const statusField = panel === "listings" ? "state" : "status";
  const filtered = rows.filter((row) => {
    const publishedName = panel === "listings" ? display((row as Listing).facts.name) : "";
    const text = [row.reference, row.name, row.title, row.organisation, row.id, publishedName].map(display).join(" ").toLowerCase();
    return (!statusFilter || row[statusField] === statusFilter) && text.includes(search.trim().toLowerCase());
  });
  const metrics = panel === "enquiries" ? [
    ["Received", rows.filter((row) => row.status === "Received").length],
    ["Under review", rows.filter((row) => row.status === "Under Review").length],
    ["Verification pending", rows.filter((row) => row.status === "Verification Pending").length],
  ] as const : [
    ["Draft", rows.filter((row) => row.state === "Draft").length],
    ["Approved", rows.filter((row) => row.state === "Approved").length],
    ["Published", rows.filter((row) => row.state === "Published").length],
  ] as const;

  useEffect(() => {
    if (!access) return;
    const controller = new AbortController();
    api<Row[]>("admin/" + panel + "?page=" + page, "GET", undefined, controller.signal)
      .then((records) => {
        if (!controller.signal.aborted) setResult({ panel, page, revision, rows: records });
      }).catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ panel, page, revision, rows: [], error: error.message });
      });
    return () => controller.abort();
  }, [access, panel, page, revision]);

  async function save(path: string, method: string, data: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const saved = await api<{ state?: string; publication?: { status: string } | null }>(path, method, data);
      setMessage(saved.publication?.status === "failed" ? "GitHub Pages did not confirm the release."
        : saved.publication ? "Publication requested. Check the listing for progress."
        : saved.state === "Published" ? "Listing published to the website." : "Saved.");
      setRevision((version) => version + 1);
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  function switchPanel(id: Panel) {
    setPanel(id);
    setPage(0);
    setResult(undefined);
    setRevision((version) => version + 1);
    setSearch("");
    setStatusFilter("");
    setMessage("");
  }

  if (!access) return <div className="admin-shell admin-locked">
    <div className="admin-auth">
      <p className="admin-brand-name">Kaunga &amp; Son Gems Ltd</p>
      <h1>Administration</h1>
      {pending ? <p role="status">Checking access…</p> : !session ? <SignIn load={load} /> : <>
        {session.role !== "administrator" ? <p role="status">This account has no administrator access.</p> : <Authenticator session={session} load={load} />}
        <SignOut load={load} />
      </>}
    </div>
  </div>;

  return <div className="admin-shell">
    <aside className="admin-sidebar" aria-label="Kaunga administration">
      <div className="admin-brand">
        <img src={sitePath("/kaunga-wordmark.webp")} alt="" width="66" height="46" />
        <span>Kaunga &amp; Son Gems<small>Administration</small></span>
      </div>
      <nav aria-label="Administration sections">
        {Object.entries(panels).map(([key, item]) => (
          <button key={key} type="button" aria-pressed={panel === key} disabled={busy} onClick={() => switchPanel(key as Panel)}>
            <span>{item.label}</span><span aria-hidden="true">›</span>
          </button>
        ))}
      </nav>
      <a className="admin-website-link" href="https://mnjeri22.github.io/kaunga-gems-ltd/" target="_blank" rel="noopener noreferrer">Public website <span aria-hidden="true">↗</span></a>
    </aside>

    <div className="admin-workspace">
      <header className="admin-workspace-header">
        <div><h1>{panels[panel].title}</h1><p>{panels[panel].description}</p></div>
        <div className="admin-account"><span>{session.email}</span><SignOut load={load} /></div>
      </header>
      {message && <p className="admin-message" role="status">{message}</p>}
      {typeHasStatus && currentResult && !currentResult.error && <section className="admin-overview" aria-label="Status on this page">
        <h2>Status on this page</h2>
        <dl>{metrics.map(([label, total]) => <div key={label}><dt>{label}</dt><dd>{total}</dd></div>)}</dl>
      </section>}
      {panel === "listings" && <details className="admin-record admin-create">
        <summary>Create a draft listing</summary>
        <div className="admin-record-detail"><ListingEditor save={save} busy={busy} /></div>
      </details>}
      {panel === "documents" && <form className="resource-form admin-record admin-record-detail" onSubmit={(event) => void save("admin/document_access", "POST", formData(event))}>
        <h2>Manage document access</h2>
        <div className="resource-form-grid">
          <label>Document ID<input name="document_id" required maxLength={36} /></label>
          <label>Account ID<input name="user_id" required maxLength={36} /></label>
          <label>Access change<select name="action"><option value="grant">Grant access</option><option value="revoke">Revoke access</option></select></label>
        </div>
        <button className="resource-button" disabled={busy}>Save access</button>
      </form>}
      <section className="admin-results" aria-label={panels[panel].label + " records"} aria-busy={loading}>
        {currentResult?.error && <p className="admin-message" role="status">{currentResult.error}</p>}
        {typeHasStatus && rows.length > 0 && <div className="resource-form admin-filters">
          <label>Search this page<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or reference" /></label>
          <label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>{(panel === "listings" ? contract.listingStatuses : contract.statuses).map((value) => <option key={value}>{value}</option>)}
          </select></label>
        </div>}
        {loading && <p className="admin-empty" role="status">Loading records…</p>}
        {!loading && !currentResult?.error && filtered.length === 0 && <p className="admin-empty">{rows.length ? "No records match these filters." : "No records on this page."}</p>}
        <div className="admin-records">
          {filtered.map((row) => <AdminRecord key={panel + ":" + String(row.id ?? row.user_id ?? row.record_id)} panel={panel} row={row} save={save} busy={busy || loading} />)}
        </div>
        {(page > 0 || rows.length >= 50) && <div className="platform-controls admin-pagination">
          <button type="button" disabled={loading || busy || page === 0} onClick={() => setPage(page - 1)}>Previous page</button>
          <span>Page {page + 1}</span>
          <button type="button" disabled={loading || busy || rows.length < 50} onClick={() => setPage(page + 1)}>Next page</button>
        </div>}
      </section>
    </div>
  </div>;
}

export function InvestorAccount() {
  const { session, pending, load } = useSession();
  const [documents, setDocuments] = useState<{ id: string; title: string }[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!session) return;
    let current = true;
    api<typeof documents>("documents").then((list) => {
      if (current) { setDocuments(list); setStatus(list.length ? "" : "No documents are currently shared with this account."); }
    }).catch((error: Error) => { if (current) setStatus(error.message); });
    return () => { current = false; };
  }, [session]);

  if (pending) return <p role="status">Checking access…</p>;
  if (!session) return <SignIn load={load} />;
  return <div className="platform-stack">
    <SignOut load={async () => { setDocuments([]); setStatus(""); await load(); }} />
    <ul>{documents.map((document) => <li key={document.id}><a className="resource-text-link" href={sitePath("/api/documents/" + document.id)}>{document.title}</a></li>)}</ul>
    {status && <p role="status">{status}</p>}
  </div>;
}
