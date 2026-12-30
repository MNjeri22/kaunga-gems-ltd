"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import EnquiryForm from "./enquiry-form";
import Catalogue from "./catalogue";
import { sitePath } from "./site-path";
import "./marketplace.css";

const supplierUploadForm = "https://docs.google.com/forms/d/e/1FAIpQLSevMxSEg1ynNdZx2TWoLc8eCpMex0iVMO6Nq5iYjsxllpCuNA/viewform";

const tradeOptions = [
  {
    id: "gold-buy",
    action: "Request a gold quote",
    details: "Include target purity, quantity, destination and timing.",
  },
  {
    id: "gold-supply",
    action: "Supply gold",
    details: "Include form, purity, quantity, origin and available assay or provenance records.",
  },
  {
    id: "gem-buy",
    action: "Request a gemstone quote",
    details: "Include stone type, form, weight, treatment preferences, quantity and destination.",
  },
  {
    id: "gem-sell",
    action: "Supply gemstones",
    details: "Include stone type, form, weight, quantity, origin, treatment and any lab reports.",
  },
] as const;

const tradeCategories = [
  { title: "Gold", image: "/editorial-gold.webp", alt: "A mineral sample held over a tray at a mining site", options: tradeOptions.slice(0, 2) },
  { title: "Gemstones", image: "/specimen-tsavorite.webp", alt: "Rough green tsavorite crystals in natural host rock", options: tradeOptions.slice(2) },
] as const;

export default function Marketplace() {
  const [selected, setSelected] = useState<(typeof tradeOptions)[number]>();

  useEffect(() => {
    function selectFromHash() {
      const id = window.location.hash.slice(1);
      setSelected(tradeOptions.find((option) => option.id === id));
    }

    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  return (
    <div className="marketplace">
      <section aria-labelledby="trade-heading">
        <h2 id="trade-heading">Buy or supply</h2>
        <div className="market-materials">
          {tradeCategories.map(({ title, image, alt, options }) => (
            <article className="market-material" key={title}>
              <Image src={sitePath(image)} alt={alt} width={640} height={400} sizes="(max-width: 640px) 100vw, 50vw" />
              <div className="market-material-body">
                <h3>{title}</h3>
                <div className="market-material-actions">
                  {options.map((option) => (
                    <a key={option.id} href={"#" + option.id}
                      aria-current={selected?.id === option.id ? "true" : undefined}
                      onClick={() => setSelected(option)}>
                      {option.action}<span aria-hidden="true">→</span>
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="market-scroll-target">
        {tradeOptions.map((option) => <span key={option.id} id={option.id} />)}
      </div>
      {selected && (
        <section className="market-intake" aria-labelledby="trade-form-title">
          <h2 id="trade-form-title">{selected.action}</h2>
          <p>{selected.details} Add your business details and list any supporting records available.</p>
          <EnquiryForm enquiryType={selected.id} compact />
        </section>
      )}

      <Catalogue />

      <section className="market-document-access" aria-labelledby="supplier-upload-title">
        <div>
          <h2 id="supplier-upload-title">Supplier documents</h2>
          <p>Use your invited Google account and have your Kaunga reference and original enquiry email ready.</p>
        </div>
        <a className="resource-button" href={supplierUploadForm} target="_blank" rel="noopener noreferrer">
          Open private upload
        </a>
      </section>
    </div>
  );
}
