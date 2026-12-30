import { email } from "./company";
import Catalogue from "./catalogue";
import EnquiryForm, { type EnquiryCategory } from "./enquiry-form";
import { sitePath } from "./site-path";

const enquiryRoutes = {
  gold: [
    ["gold-buy", "Gold purchase enquiry", "Share the form, target purity, quantity, destination and timing."],
    ["gold-supply", "Gold supplier registration", "Share your company details, supply, origin and assay or provenance records."],
    ["gold-investment", "Gold investment proposal", "Describe your capital range, preferred region and partnership structure."],
  ],
  gemstones: [
    ["gem-buy", "Buy wholesale gemstones", "Send the stone type, quantity, colour, weight, treatment preferences and destination."],
    ["gem-sell", "Sell your gemstones", "Tell us about the stones, their origin, quantities and any available lab reports."],
  ],
  "investment-opportunities": [["gold-investment", "Submit an investment proposal", "Tell us who you represent, your indicative investment capacity, the market and the proposed structure."]],
  partnerships: [["partnership", "Submit a partnership proposal", "Share the proposed location, responsibilities, work plan and commercial terms."]],
} satisfies Record<string, [EnquiryCategory, string, string][]>;

export function CommercialForms({ section }: { section: keyof typeof enquiryRoutes }) {
  return <section className="platform-stack resource-subsection" aria-label="Commercial enquiry forms">
    {enquiryRoutes[section].map(([id, title, details]) => (
      <section className="platform-panel" key={id} id={id}>
        <h2>{title}</h2>
        <p>{details}</p>
        <EnquiryForm enquiryType={id} compact />
      </section>
    ))}
  </section>;
}

export function CommercialCatalogue({ section }: { section: "gemstones" | "gold" }) {
  return <div className="resource-subsection"><Catalogue material={section} /></div>;
}

export function MarketIntelligence() {
  return <section className="platform-stack" aria-labelledby="market-resource-title">
    <div className="platform-heading"><h2 id="market-resource-title">Market references and trade guides</h2><p>Use these resources when preparing a sourcing brief, reviewing a gemstone report or assessing a mineral opportunity.</p></div>
    <div className="platform-grid">
      <article className="platform-panel"><h3>Gold benchmark prices</h3><p>The LBMA publishes information about its independently administered London gold benchmark. Check the source for the currency, publication time, delay and data access terms. Commercial quotations are agreed separately.</p><p><a className="resource-text-link" href="https://www.lbma.org.uk/prices-and-data/lbma-precious-metal-prices">Visit LBMA Precious Metal Prices</a></p></article>
      <article className="platform-panel"><h3>Understand a gemstone report</h3><p>Ask which laboratory issued the report and which characteristics it covers. If origin or treatment matters to the transaction, confirm exactly what the report states.</p><p><a className="resource-text-link" href="https://www.gia.edu/gem-lab-service/colored-stone-analysis-report-service">See GIA coloured-stone reports</a></p></article>
      <article className="platform-panel"><h3>Prepare a gold sourcing brief</h3><p>Include the desired form and purity, quantity, destination and timing. Discuss assay, provenance, inspection and delivery before agreeing terms.</p><p><a className="resource-text-link" href={sitePath("/gold/#purchase-payment")}>See the purchase process</a></p></article>
      <article className="platform-panel"><h3>Review an exploration proposal</h3><p>Identify the licence holder, project stage, supporting documents and parties to the proposed agreement. Start with the official register for the project jurisdiction.</p><p><a className="resource-text-link" href={sitePath("/investment-opportunities/#cadastre-heading")}>Find official cadastre resources</a></p></article>
    </div>
  </section>;
}

export function CommercialPolicy({ section }: { section: "privacy" | "terms" }) {
  return <div className="platform-stack">
    {section === "privacy" ? <>
      <section className="platform-panel"><h2>Information you send us</h2><p>When you enquire, we receive the contact details and commercial information you choose to supply. We use that information to review your request, contact you and follow up on the proposed business relationship.</p></section>
      <section className="platform-panel"><h2>Documents and third-party services</h2><p>Our hosted forms and approved document rooms may use Google services. Send sensitive records only through the private upload you have been invited to use. Contact us to ask about access, correction, deletion or how we handle your enquiry.</p></section>
    </> : <>
      <section className="platform-panel"><h2>Enquiries and availability</h2><p>Submitting a form is a request for review. Availability, quantity, provenance, treatment and purity are subject to confirmation. Quotes, inspection, delivery and payment terms are agreed separately in writing.</p></section>
      <section className="platform-panel"><h2>Projects and documentation</h2><p>Commercial project information is for discussion and due diligence. Verify the applicable licences, rights, assay or laboratory records and export requirements independently before entering an agreement. Investment returns are not guaranteed. Website imagery is illustrative unless identified as a specific approved listing or company photograph.</p></section>
    </>}
    <p>Questions about this website? <a className="resource-text-link" href={"mailto:" + email}>{email}</a></p>
  </div>;
}
