"use client";

import { type FormEvent, useEffect, useState } from "react";
import { email } from "./company";

const enquiryTypes = {
  "gold-investment": { label: "Gold investment or financing proposal", fields: [["Capital range", "Optional. Include currency."], ["Preferred geography", "Country or region"], ["Partnership structure", "For example, financing or joint venture"]] },
  "gold-buy": { label: "Gold purchase enquiry", fields: [["Quantity and specifications", "Include form and purity requirements"], ["Destination and delivery", "Country and preferred timing"]] },
  "gold-supply": { label: "Gold supply enquiry", fields: [["Available quantity and form", "Include purity if documented"], ["Source and availability", "Country and timeframe"]] },
  "gem-buy": { label: "Gemstone sourcing / quotation request", fields: [["Stone and form", "Species, rough or polished"], ["Quantity and specifications", "Weight, colour, treatment and report preferences"], ["Destination and delivery", "Country and preferred timing"]] },
  "gem-sell": { label: "Gemstone seller enquiry", fields: [["Stone and availability", "Species, form and available quantity"], ["Origin, treatment and reports", "Describe documentation you already have"]] },
  partnership: { label: "Strategic partnership or joint venture", fields: [["Proposed collaboration", "Scope and geography"], ["Your role", "What your organisation brings to the proposal"]] },
  documents: { label: "Request investor materials", fields: [["Materials requested", "Name the documents you would like to discuss"]] },
  general: { label: "General business enquiry", fields: [] },
} as const;

type EnquiryType = keyof typeof enquiryTypes;

function isEnquiryType(value: string): value is EnquiryType {
  return Object.hasOwn(enquiryTypes, value);
}

export default function EnquiryForm() {
  const [type, setType] = useState<EnquiryType>("general");
  const [prepared, setPrepared] = useState<{ body: string; href: string } | null>(null);

  useEffect(() => {
    function applyHash() {
      const value = window.location.hash.slice(1);
      if (isEnquiryType(value)) {
        setType(value);
        setPrepared(null);
      }
    }
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = [...new FormData(event.currentTarget)]
      .map(([label, value]) => [label, String(value).trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => label + ": " + value);
    const body = [enquiryTypes[type].label, "", ...details].join("\r\n");
    setPrepared({
      body,
      href: "mailto:" + email + "?subject=" + encodeURIComponent(enquiryTypes[type].label) + "&body=" + encodeURIComponent(body),
    });
  }

  return (
    <form className="resource-form" onSubmit={prepare} onChange={() => setPrepared(null)}>
      <label>Enquiry type
        <select value={type} onChange={(event) => { if (isEnquiryType(event.target.value)) setType(event.target.value); }}>
          {Object.entries(enquiryTypes).map(([value, entry]) => <option key={value} value={value}>{entry.label}</option>)}
        </select>
      </label>
      <div className="resource-form-grid">
        <label>Full name<input name="Name" autoComplete="name" required maxLength={100} /></label>
        <label>Company or organisation<input name="Organisation" autoComplete="organization" maxLength={120} /></label>
        <label>Email address<input name="Email" type="email" autoComplete="email" required maxLength={150} /></label>
        <label>Country<input name="Country" autoComplete="country-name" required maxLength={80} /></label>
        {enquiryTypes[type].fields.map(([label, placeholder]) => (
          <label key={label}>{label}<input name={label} placeholder={placeholder} maxLength={160} /></label>
        ))}
      </div>
      <label>Tell us what you need<textarea name="Enquiry details" required rows={5} maxLength={900} /></label>
      <p>This form prepares an email for you to review and send. Please leave confidential documents and financial account details out of the initial enquiry.</p>
      <button className="resource-button" type="submit">Prepare Enquiry</button>
      <div aria-live="polite">
        {prepared && (
          <div className="resource-draft">
            <p>Your draft is ready. Open it in your email app, or copy the text and email it to {email}.</p>
            <textarea aria-label="Prepared enquiry" readOnly value={prepared.body} rows={6} />
            <a className="resource-button" href={prepared.href}>Open Email Draft</a>
          </div>
        )}
      </div>
    </form>
  );
}
