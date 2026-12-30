"use client";

import { useEffect, useState } from "react";
import published from "./marketplace-catalogue.json";
import { sitePath } from "./site-path";

const searchable = ["category", "origin", "form", "colour", "weight", "carat", "cut", "clarity", "treatment", "certification", "availability"] as const;
type Field = typeof searchable[number];
type Listing = Partial<Record<Field, string>> & {
  id: string;
  name: string;
  material: "gold" | "gemstones";
  quantity?: string;
  specification?: string;
  dimensions?: string;
  images?: string[];
};
const pageLabels: Record<string, string> = { carat: "Carat weight", colour: "Colour", certification: "Lab report" };
const gemstoneCategories = ["Emerald", "Ruby", "Sapphire", "Tanzanite", "Tourmaline", "Aquamarine", "Garnet", "Amethyst", "Citrine"];
const staticListings = published.listings as Listing[];
const serverMode = process.env.NEXT_PUBLIC_KAUNGA_PLATFORM === "true";

function displayName(field: string) {
  return pageLabels[field] ?? field[0].toUpperCase() + field.slice(1);
}

function safeImage(path: string) {
  return /^\/(?!\/)[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|avif|png)$/i.test(path) ? sitePath(path) : undefined;
}

export default function Catalogue({ material }: { material?: Listing["material"] }) {
  const [filters, setFilters] = useState<Partial<Record<Field, string>>>({});
  const [records, setRecords] = useState(serverMode ? [] : staticListings);
  const [selected, setSelected] = useState("");
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    function select() {
      setSelected(new URLSearchParams(window.location.search).get("listing") || "");
    }
    select();
    window.addEventListener("popstate", select);
    return () => window.removeEventListener("popstate", select);
  }, []);

  useEffect(() => {
    if (!serverMode) return;
    const controller = new AbortController();
    fetch(sitePath("/api/catalogue"), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<Listing[]>;
      }).then(setRecords)
      .catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    return () => controller.abort();
  }, []);

  const listings = records.filter((listing) => !material || listing.material === material);
  const matching = selected
    ? listings.filter((listing) => listing.id === selected)
    : listings.filter((listing) => searchable.every((field) => !filters[field] || listing[field] === filters[field]));

  return (
    <section className="platform-stack" aria-labelledby="market-listings-title">
      <div>
        <h2 id="market-listings-title">{material === "gemstones" ? "Gemstone catalogue" : material === "gold" ? "Published gold opportunities" : "Approved listings"}</h2>
        {material === "gemstones" && <p className="intro">Send a sourcing brief for {gemstoneCategories.join(", ")} or another stone.</p>}
        {unavailable && <p role="status">The catalogue could not refresh. Contact our team for current availability.</p>}
      </div>
      {selected && <a className="resource-text-link" href={sitePath(material ? "/" + material + "/#market-listings-title" : "/suppliers-buyers/#market-listings-title")}>See all listings</a>}
      {!selected && listings.length > 0 && <details className="platform-panel" open>
        <summary>Filter listings</summary>
        <div className="resource-form resource-form-grid">
          {searchable.map((field) => {
            const values = [...new Set(listings.map((listing) => listing[field]).filter((value): value is string => Boolean(value)))].sort();
            if (!values.length) return null;
            return <label key={field}>{displayName(field)}
              <select value={filters[field] ?? ""} onChange={(event) => setFilters({ ...filters, [field]: event.target.value })}>
                <option value="">Any</option>
                {values.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>;
          })}
        </div>
      </details>}
      <p role="status">{matching.length > 0 ? matching.length + (matching.length === 1 ? " listing" : " listings") : selected ? "This listing is unavailable." : listings.length ? "No listings match these filters." : "There are no published listings at the moment."}</p>
      <div className="platform-grid">
        {matching.map((listing) => (
          <article key={listing.id} className="platform-panel">
            <h3>{listing.name}</h3>
            {listing.images?.length ? <div className="catalogue-images">{listing.images.map((image, index) => {
              const src = safeImage(image);
              return src && <img key={image} src={src} alt={listing.name + ", view " + (index + 1)} width="320" height="240" loading="lazy" />;
            })}</div> : null}
            <dl className="catalogue-facts">
              <dt>Reference</dt><dd>{listing.id}</dd>
              {[...searchable, "quantity", "specification", "dimensions"].map((field) => {
                const value = listing[field as keyof Listing];
                return typeof value === "string" && value.trim()
                  ? <div key={field} style={{ display: "contents" }}><dt>{displayName(field)}</dt><dd>{value}</dd></div>
                  : null;
              })}
            </dl>
            <div className="resource-actions">
              {!selected && <a className="resource-text-link" href={sitePath((material === "gold" ? "/gold/" : material === "gemstones" ? "/gemstones/" : "/suppliers-buyers/") + "?listing=" + encodeURIComponent(listing.id) + "#market-listings-title")}>Listing details</a>}
              {listing.availability !== "Sold" && <a className="resource-button" href={sitePath("/contact/?reference=" + encodeURIComponent(listing.id) + (listing.material === "gold" ? "#gold-buy" : "#gem-buy"))}>Request a quotation</a>}
            </div>
          </article>
        ))}
      </div>
      {matching.length === 0 && <a className="resource-text-link" href={sitePath(material === "gold" ? "/gold/#gold-buy" : "/gemstones/#gem-buy")}>Submit a sourcing enquiry <span aria-hidden="true">↗</span></a>}
    </section>
  );
}
