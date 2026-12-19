"use client";

import { useEffect, useState } from "react";

const publishedForm = "https://docs.google.com/forms/d/e/1FAIpQLSfNTyAF1OdA-Z2iTq48nCjLSK6xgi6l31TVoTGJB4b6RqAnJg/viewform";
const categories: Readonly<Record<string, string>> = {
  "gold-investment": "Gold investment or financing proposal",
  "gold-buy": "Gold purchase enquiry",
  "gold-supply": "Gold supply enquiry",
  "gem-buy": "Gemstone sourcing / quotation request",
  "gem-sell": "Gemstone seller enquiry",
  partnership: "Strategic partnership or joint venture",
  documents: "Request investor materials",
  general: "General business enquiry",
};

type Props = { enquiryType?: keyof typeof categories };

export default function EnquiryForm({ enquiryType }: Props) {
  const [category, setCategory] = useState("");

  useEffect(() => {
    if (enquiryType) return;

    function applyHash() {
      const key = window.location.hash.slice(1);
      setCategory(Object.hasOwn(categories, key) ? categories[key] : "");
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [enquiryType]);

  const form = new URL(publishedForm);
  const selectedCategory = enquiryType ? categories[enquiryType] : category;
  if (selectedCategory) {
    form.searchParams.set("usp", "pp_url");
    form.searchParams.set("entry.1937331221", selectedCategory);
  }
  const standalone = form.href;
  form.searchParams.set("embedded", "true");

  return (
    <section className="resource-form direct-enquiry" aria-label="Website enquiry form">
      <iframe key={form.href} title="Kaunga & Son Gems website enquiry form" src={form.href} />
      <p><a href={standalone} target="_blank" rel="noopener noreferrer">Open the enquiry form in a new tab</a></p>
    </section>
  );
}
