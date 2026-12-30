"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import EnquiryForm from "./enquiry-form";
import publishedCatalogue from "./marketplace-catalogue.json";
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

type Listing = {
  id: string;
  material: "gold" | "gemstones";
  name: string;
  form: string;
  origin: string;
  quantity: string;
  specification: string;
  availability: "Available" | "Under enquiry" | "Sold";
};

function isListing(value: unknown): value is Listing {
  if (!value || typeof value !== "object") return false;
  const listing = value as Partial<Listing>;
  return (listing.material === "gold" || listing.material === "gemstones")
    && (listing.availability === "Available" || listing.availability === "Under enquiry" || listing.availability === "Sold")
    && [listing.id, listing.name, listing.form, listing.origin, listing.quantity, listing.specification]
      .every((field) => typeof field === "string" && field.trim().length > 0);
}

const publishedListings = (publishedCatalogue.listings as unknown[]).filter(isListing);

export default function Marketplace() {
  const [selected, setSelected] = useState<(typeof tradeOptions)[number]>();
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    function selectFromHash() {
      const id = window.location.hash.slice(1);
      setSelected(tradeOptions.find((option) => option.id === id));
    }

    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  const listings = publishedListings.filter((listing) => filter === "all" || listing.material === filter);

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
          <EnquiryForm enquiryType={selected.id} />
        </section>
      )}

      <section className="market-listings" aria-labelledby="market-listings-title">
        <h2 id="market-listings-title">Approved listings</h2>
        {publishedListings.length === 0 ? (
          <p>No listings are currently published.</p>
        ) : (
          <>
            <label className="market-filter">
              Material
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="all">All materials</option>
                <option value="gold">Gold</option>
                <option value="gemstones">Gemstones</option>
              </select>
            </label>
            {listings.length === 0 && <p>No approved listings for this material.</p>}
            <div className="market-listing-grid">
              {listings.map((listing) => (
                <article key={listing.id}>
                  <h3>{listing.name}</h3>
                  <dl className="market-specs">
                    <dt>Reference</dt><dd>{listing.id}</dd>
                    <dt>Form</dt><dd>{listing.form}</dd>
                    <dt>Origin</dt><dd>{listing.origin}</dd>
                    <dt>Quantity</dt><dd>{listing.quantity}</dd>
                    <dt>Specification</dt><dd>{listing.specification}</dd>
                    <dt>Availability</dt><dd>{listing.availability}</dd>
                  </dl>
                  {listing.availability !== "Sold" &&
                    <a className="resource-text-link" href={listing.material === "gold" ? "#gold-buy" : "#gem-buy"}>
                      Request a Quote
                    </a>}
                </article>
              ))}
            </div>
          </>
        )}
      </section>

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
