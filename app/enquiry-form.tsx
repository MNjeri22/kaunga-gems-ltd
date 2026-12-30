"use client";

import { useEffect, useState, type FormEvent } from "react";
import contract from "./platform-contract.json";
import { sitePath } from "./site-path";

const publishedForm = "https://docs.google.com/forms/d/e/1FAIpQLSfNTyAF1OdA-Z2iTq48nCjLSK6xgi6l31TVoTGJB4b6RqAnJg/viewform";
const { categories } = contract;
const nativeEnquiryOrigin = process.env.NEXT_PUBLIC_KAUNGA_ENQUIRY_ORIGIN;
export type EnquiryCategory = keyof typeof categories;
type Props = { enquiryType?: EnquiryCategory; compact?: boolean };

const labels: Record<string, string> = {
  role: "Professional role", requirements: "Quality, delivery or technical requirements", quantity: "Quantity",
  destination: "Country of destination", origin: "Origin, if known", capacity: "Indicative investment capacity",
  market: "Preferred geographical markets", structure: "Preferred partnership structure", reference: "Listing reference",
  organisationRegistration: "Company registration number (if available)",
};

export default function EnquiryForm({ enquiryType, compact }: Props) {
  const [category, setCategory] = useState<EnquiryCategory | "">("");
  const [listing, setListing] = useState("");
  const [expanded, setExpanded] = useState(!compact);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [received, setReceived] = useState(false);

  useEffect(() => {
    function applyLocation() {
      const key = window.location.hash.slice(1);
      if (!enquiryType && Object.hasOwn(categories, key)) setCategory(key as EnquiryCategory);
      setListing(new URLSearchParams(window.location.search).get("reference")?.slice(0, 40) ?? "");
    }
    applyLocation();
    window.addEventListener("hashchange", applyLocation);
    return () => window.removeEventListener("hashchange", applyLocation);
  }, [enquiryType]);

  const selectedCategory = enquiryType ?? category;
  const form = new URL(publishedForm);
  if (selectedCategory) {
    form.searchParams.set("usp", "pp_url");
    form.searchParams.set("entry.1937331221", categories[selectedCategory]);
  }
  const standalone = form.href;
  form.searchParams.set("embedded", "true");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitting(true);
    setFeedback("");
    try {
      const response = await fetch(sitePath("/api/enquiries"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, category: selectedCategory }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The enquiry could not be submitted.");
      setReceived(true);
      setFeedback("Enquiry received. Your reference is " + data.reference + ".");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The enquiry could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (process.env.NEXT_PUBLIC_KAUNGA_PLATFORM === "true") {
    const detailFields = selectedCategory === "gold-investment" ? ["role", "capacity", "market", "structure"]
      : selectedCategory === "partnership" ? ["role", "market", "structure"]
      : selectedCategory === "gold-buy" || selectedCategory === "gem-buy" ? ["requirements", "quantity", "destination"]
      : selectedCategory === "gold-supply" || selectedCategory === "gem-sell" ? ["organisationRegistration", "quantity", "origin"]
      : [];
    return <section className="resource-subsection" aria-label="Website enquiry form">
      {!received && <form className="resource-form" onSubmit={submit}>
        {!enquiryType && <label>Enquiry category<select required value={category} onChange={(event) => setCategory(event.target.value as EnquiryCategory)}>
          <option value="">Select a category</option>
          {Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>}
        <div className="resource-form-grid">
          <label>Full name<input name="name" autoComplete="name" required maxLength={120} /></label>
          <label>Company<input name="organisation" autoComplete="organization" maxLength={160} /></label>
          <label>Country<input name="country" autoComplete="country-name" required maxLength={100} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>Telephone<input name="telephone" type="tel" autoComplete="tel" maxLength={45} /></label>
          {detailFields.map((id) => <label key={id}>{labels[id]}<input name={id} maxLength={400} /></label>)}
          {listing && <label>Listing reference<input name="reference" value={listing} readOnly /></label>}
        </div>
        <label>Describe your enquiry<textarea name="description" rows={5} maxLength={4000} required /></label>
        <label className="platform-hide" aria-hidden="true">Leave empty<input type="text" name="website" autoComplete="off" tabIndex={-1} /></label>
        <label className="platform-check"><input type="checkbox" name="consent" required /><span>I agree to share this information for enquiry follow-up. <a href={sitePath("/privacy/")}>Website privacy</a></span></label>
        <button className="resource-button" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit enquiry"}</button>
      </form>}
      {feedback && <p role="status">{feedback}</p>}
    </section>;
  }

  const nativeForm = nativeEnquiryOrigin ? new URL("/enquiry/", nativeEnquiryOrigin) : undefined;
  if (nativeForm?.protocol === "https:") {
    if (selectedCategory) nativeForm.hash = selectedCategory;
    if (listing) nativeForm.searchParams.set("reference", listing);
    const href = nativeForm.href;
    return <section className="resource-form direct-enquiry enquiry-loading" aria-label="Website enquiry form">
      {compact && <div className="resource-actions">
        <button className="resource-button" type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide enquiry form" : "Open enquiry form"}</button>
      </div>}
      {expanded && <iframe className="native-enquiry-frame" key={href} title="Kaunga website enquiry form" src={href} loading={compact ? "lazy" : "eager"} />}
      <p><a href={href} target="_blank" rel="noopener noreferrer">Open the enquiry form in a new tab</a></p>
    </section>;
  }

  return <section className="resource-form direct-enquiry enquiry-loading" aria-label="Website enquiry form">
    {listing && <p>Include listing reference <strong>{listing}</strong> in your enquiry.</p>}
    {compact && <div className="resource-actions">
      <button className="resource-button" type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide enquiry form" : "Open enquiry form"}</button>
      <a href={standalone} target="_blank" rel="noopener noreferrer">Open in a new tab <span aria-hidden="true">↗</span></a>
    </div>}
    {expanded && <iframe key={form.href} title={selectedCategory ? categories[selectedCategory] : "Kaunga & Son Gems website enquiry form"} src={form.href} loading={compact ? "lazy" : "eager"} referrerPolicy="strict-origin-when-cross-origin" />}
    {!compact && <p><a href={standalone} target="_blank" rel="noopener noreferrer">Open the enquiry form in a new tab</a></p>}
  </section>;
}

export function Newsletter() {
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch(sitePath("/api/newsletter"), {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
      });
      if (!response.ok) throw new Error();
      setSent(true);
      setStatus("Your request for updates was received.");
    } catch {
      setStatus("Subscription could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="shell section" aria-labelledby="newsletter-title">
    <h2 id="newsletter-title">Company updates</h2>
    {!sent && <form className="resource-form" onSubmit={subscribe}>
      <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
      <label className="platform-check"><input type="checkbox" name="consent" required /><span>I agree to receive company updates. <a href={sitePath("/privacy/")}>Website privacy</a></span></label>
      <button className="resource-button" disabled={busy}>Subscribe</button>
    </form>}
    {status && <p role="status">{status}</p>}
  </section>;
}
