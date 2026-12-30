"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import contract from "./platform-contract.json";
import { sitePath } from "./site-path";

type Session = { email: string; role: string; assurance: string; factors: string[] };
type Row = Record<string, unknown> & { id: string };
type Enquiry = Row & { category: keyof typeof contract.categories; description: string; status: string; updated_at: string; details: Record<string, string> };
type Listing = Row & { state: string; publication?: { status: string; target: string; run?: number } | null; material: string; facts: Record<string, string | string[]>; updated_at: string };
type Panel = "enquiries" | "listings" | "events" | "documents" | "users";

async function api<T>(path: string, method = "GET", data?: Record<string, unknown>) {
  const response = await fetch(sitePath("/api/" + path), {
    method,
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

function ListingEditor({ listing, save }: { listing?: Listing; save: (path: string, method: string, data: Record<string, unknown>) => Promise<void> }) {
  const [state, setState] = useState(listing?.state ?? "Draft");
  const editable = !listing || listing.state === "Draft" && state === "Draft";
  if (listing?.publication) {
    const { status, target, run } = listing.publication;
    return <div className="platform-stack">
      <p>{status === "failed" ? "GitHub Pages did not confirm the release. Retry this publication or check the run." : "Waiting for GitHub Pages to confirm this publication."}</p>
      <div className="platform-controls">
        <button type="button" onClick={() => void save("admin/listings/" + listing.id + "/publication", "POST", {})}>Check publication</button>
        {status === "failed" && <button type="button" onClick={() => void save("admin/listings/" + listing.id, "PATCH", { state: target, updated_at: listing.updated_at })}>Retry publication</button>}
        {run && <a href={"https://github.com/MNjeri22/kaunga-gems-ltd/actions/runs/" + run} target="_blank" rel="noopener noreferrer">View deployment</a>}
      </div>
    </div>;
  }
  const allowed = !listing ? ["Draft"] : listing.state === "Draft" ? ["Draft", "Approved", "Archived"] : listing.state === "Approved" ? ["Approved", "Published", "Draft", "Archived"] : listing.state === "Published" ? ["Published", "Draft", "Archived"] : ["Archived", "Draft"];
  return <form className="resource-form" onSubmit={(event) => {
    const data = formData(event);
    if (listing && state !== listing.state && !window.confirm("Change " + listing.id + " from " + listing.state + " to " + state + "?")) return;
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
    <button type="submit" className="resource-button" disabled={listing?.state === state && !editable}>{listing ? "Save listing" : "Create draft"}</button>
  </form>;
}

function EnquiryEditor({ entry, save }: { entry: Enquiry; save: (path: string, method: string, data: Record<string, unknown>) => Promise<void> }) {
  return <>
    <dl className="catalogue-facts">
      {["name", "organisation", "email", "country", "telephone", "created_at", "description"].filter((field) => entry[field]).map((field) => <div key={field} style={{ display: "contents" }}><dt>{field === "created_at" ? "Received" : field}</dt><dd>{display(entry[field])}</dd></div>)}
      {Object.entries(entry.details).map(([field, value]) => <div key={field} style={{ display: "contents" }}><dt>{field}</dt><dd>{value}</dd></div>)}
    </dl>
    <form className="resource-form" onSubmit={(event) => void save("admin/enquiries/" + entry.id, "PATCH", { ...formData(event), updated_at: entry.updated_at })}>
      <label>Status<select name="status" defaultValue={entry.status}>{contract.statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Assigned representative<input name="assigned_to" maxLength={120} defaultValue={display(entry.assigned_to)} /></label>
      <label>Internal notes<textarea name="internal_notes" maxLength={4000} defaultValue={display(entry.internal_notes)} /></label>
      <label>Add a follow-up entry<textarea name="follow_up" maxLength={2000} placeholder="Record the action or outcome" /></label>
      <button className="resource-button">Save enquiry</button>
    </form>
  </>;
}

export default function AdminConsole() {
  const { session, pending, load } = useSession();
  const [panel, setPanel] = useState<Panel>("enquiries");
  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const access = session?.role === "administrator" && session.assurance === "aal2";

  const refresh = useCallback(async () => {
    if (!access) return;
    setLoading(true);
    setRows([]);
    try { setRows(await api<Row[]>("admin/" + panel + "?page=" + page)); }
    catch (error) { setMessage((error as Error).message); }
    finally { setLoading(false); }
  }, [access, panel, page]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function save(path: string, method: string, data: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const saved = await api<{ state?: string; publication?: { status: string } | null }>(path, method, data);
      setMessage(saved.publication?.status === "failed" ? "GitHub Pages did not confirm the release." : saved.publication ? "Publication requested. Check the listing for progress." : "Saved.");
      await refresh();
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  if (pending) return <p role="status">Checking access…</p>;
  if (!session) return <SignIn load={load} />;

  return <div className="platform-stack">
    <div className="home-closing-inner"><p>Signed in as {session.email}</p><SignOut load={load} /></div>
    {session.role !== "administrator" ? <p role="status">This account has no administrator access.</p> : !access ? <Authenticator session={session} load={load} /> : <>
      <div className="platform-controls" role="group" aria-label="Administration sections">
        {([["enquiries","Enquiries"],["listings","Inventory and gold opportunities"],["documents","Documents"],["users","Accounts"],["events","Audit and follow-up"]] as const).map(([id, title]) =>
          <button key={id} type="button" aria-pressed={panel === id} onClick={() => { setPanel(id); setPage(0); setMessage(""); }}>{title}</button>)}
      </div>
      {message && <p role="status">{message}</p>}
      {loading && <p role="status">Loading records…</p>}
      {panel === "listings" && <details className="platform-panel"><summary>Create a draft listing</summary><ListingEditor save={save} /></details>}
      {panel === "documents" && <form className="resource-form platform-panel" onSubmit={(event) => void save("admin/document_access", "POST", formData(event))}>
        <h2>Manage document access</h2>
        <label>Document ID<input name="document_id" required maxLength={36} /></label>
        <label>Account ID<input name="user_id" required maxLength={36} /></label>
        <label>Access change<select name="action"><option value="grant">Grant access</option><option value="revoke">Revoke access</option></select></label>
        <button className="resource-button" disabled={busy}>Save access</button>
      </form>}
      {!loading && rows.length === 0 && <p>No records on this page.</p>}
      {rows.map((row) => {
        const key = String(row.id ?? row.user_id);
        if (panel === "enquiries") {
          const entry = row as Enquiry;
          return <details className="platform-panel" key={key}><summary>{display(entry.reference)} · {contract.categories[entry.category]} · {entry.status}</summary><EnquiryEditor key={entry.updated_at} entry={entry} save={save} /></details>;
        }
        if (panel === "listings") {
          const listing = row as Listing;
          return <details className="platform-panel" key={key}><summary>{listing.id} · {display(listing.facts.name)} · {listing.material} · {listing.state}{listing.publication ? " · Publication " + listing.publication.status : ""}</summary><ListingEditor key={listing.updated_at} listing={listing} save={save} /></details>;
        }
        return <article className="platform-panel" key={key}><dl className="catalogue-facts">{Object.entries(row).filter(([field]) => field !== "storage_path").map(([field, value]) => <div style={{ display: "contents" }} key={field}><dt>{field.replaceAll("_", " ")}</dt><dd>{display(value)}</dd></div>)}</dl></article>;
      })}
      <div className="platform-controls">
        <button type="button" disabled={loading || page === 0} onClick={() => setPage(page - 1)}>Previous page</button>
        <span>Page {page + 1}</span>
        <button type="button" disabled={loading || rows.length < 50} onClick={() => setPage(page + 1)}>Next page</button>
      </div>
    </>}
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
