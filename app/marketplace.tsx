"use client";

import { useEffect, useState } from "react";
import EnquiryForm from "./enquiry-form";
import publishedCatalogue from "./marketplace-catalogue.json";

const supplierUploadForm = "https://docs.google.com/forms/d/e/1FAIpQLSevMxSEg1ynNdZx2TWoLc8eCpMex0iVMO6Nq5iYjsxllpCuNA/viewform";

const tradeOptions = [
  {
    id: "gold-buy",
    title: "Buy gold",
    action: "Request a Gold Quote",
    details: "Specify the gold form, target purity, quantity and unit, destination, and delivery date.",
  },
  {
    id: "gold-supply",
    title: "Supply gold",
    action: "Register as a Gold Supplier",
    details: "Describe your available form, purity, quantity and unit, country of origin, and which assay, provenance or trade documents you can provide.",
  },
  {
    id: "gem-buy",
    title: "Buy gemstones",
    action: "Request a Gemstone Quote",
    details: "Specify the stone, rough or polished form, carat range, colour or treatment preferences, quantity, destination, and delivery date.",
  },
  {
    id: "gem-sell",
    title: "Supply gemstones",
    action: "Register as a Gemstone Supplier",
    details: "Describe the stone, rough or polished form, weight, quantity, origin, treatment disclosure, and any available laboratory reports.",
  },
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
        <div className="resource-detail-cards market-pathways">
          {tradeOptions.map((option) => (
            <article key={option.id}>
              <h3>{option.title}</h3>
              <p>{option.details}</p>
              <a className="resource-text-link" href={"#" + option.id}
                aria-current={selected?.id === option.id ? "true" : undefined}
                onClick={() => setSelected(option)}>{option.action}</a>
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
          <p>In “Tell us what you need”, include your registered business name, country of registration and business registration number, if applicable. {selected.details}</p>
          <p>List the supporting documents you can provide. If Kaunga requests copies, we will give you an enquiry reference and access to the private upload form below.</p>
          <EnquiryForm enquiryType={selected.id} />
        </section>
      )}

      <section className="market-review" aria-labelledby="supplier-upload-title">
        <h2 id="supplier-upload-title">Upload requested supplier documents</h2>
        <p>If Kaunga has invited you to upload documents for a gold or gemstone supply enquiry, use the invited Google account. Have your Kaunga enquiry reference and the business email from your original enquiry ready.</p>
        <a className="resource-button" href={supplierUploadForm} target="_blank" rel="noopener noreferrer">
          Open Private Supplier Upload
        </a>
      </section>

      <section className="market-listings" aria-labelledby="market-listings-title">
        <h2 id="market-listings-title">Approved listings</h2>
        {publishedListings.length === 0 ? (
          <p>No listings have been published yet. You can still request a quote or submit stock for review.</p>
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
            <div className="resource-detail-cards market-pathways">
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

      <section className="market-review" aria-labelledby="market-review-title">
        <h2 id="market-review-title">How Kaunga reviews enquiries</h2>
        <ol>
          <li><strong>Submit your enquiry.</strong> Share your company details and buying or supply requirements.</li>
          <li><strong>Confirm business and trade documents.</strong> Our team follows up with the business and requests supporting evidence where applicable.</li>
          <li><strong>Discuss next steps.</strong> Kaunga reviews matching supply, any listing for publication, and the documents needed for a proposed transaction.</li>
        </ol>
      </section>

    </div>
  );
}
