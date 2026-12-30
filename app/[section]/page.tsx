import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import IntroVideos from "../about/intro-videos";
import Slideshow from "../about/slideshow";
import Cadastre from "../cadastre";
import { email, locations, phoneNumbers } from "../company";
import EnquiryForm from "../enquiry-form";
import { CommercialCatalogue, CommercialForms, CommercialPolicy, MarketIntelligence } from "../commercial-additions";
import { breadcrumbs, pageMetadata } from "../seo";
import AdminConsole from "../admin-console";
import { fieldPhotos } from "../field-photos";
import Marketplace from "../marketplace";
import { sitePath } from "../site-path";
import "../sections.css";

type Card = { title: string; text: string; href: string; action: string };
type Page = { title: string; lead: string; photo?: { src: string; alt: string }; cards?: Card[]; sectionTitle?: string; note?: string };

const pages: Record<string, Page> = {
  "market-intelligence": { title: "Market Intelligence", lead: "Gold benchmarks, gemstone education and resources for commercial due diligence." },
  privacy: { title: "Website Privacy", lead: "How we use information you share when contacting Kaunga & Son Gems Ltd." },
  terms: { title: "Website Terms", lead: "How to use the information and enquiry services on this website." },
  enquiry: { title: "Send an enquiry", lead: "Share your contact details and commercial requirements." },
  admin: { title: "Administration", lead: "Manage commercial enquiries, listings and document access." },
  gold: {
    title: "Gold Opportunities",
    lead: "Gold purchase, supply and project enquiries.",
    photo: { src: "/editorial-gold.webp", alt: "Illustration of gloved hands inspecting gold-bearing rock" },
    sectionTitle: "Gold enquiries",
    cards: [
      { title: "Buy gold", text: "Share the form, purity, quantity and delivery details you need.", href: "/gold/#gold-buy", action: "Purchase enquiry" },
      { title: "Supply gold", text: "Introduce your business, available supply and origin documents.", href: "/gold/#gold-supply", action: "Supply enquiry" },
      { title: "Finance a proposal", text: "Outline your capital range, preferred geography and investment structure.", href: "/investment-opportunities/#gold-investment", action: "Investment enquiry" },
      { title: "Propose a joint venture", text: "Share the site, project stage and partnership you’re looking for.", href: "/partnerships/#partnership", action: "Partnership enquiry" },
    ],
  },
  gemstones: {
    title: "Gemstone Trading",
    lead: "Buy or supply rough and polished gemstones.",
    photo: { src: "/polished-gemstones.webp", alt: "Illustration of loose faceted emerald, ruby and sapphire in daylight" },
    sectionTitle: "Gemstone enquiries",
    cards: [
      { title: "Buy gemstones", text: "Specify the stone, form, weight, colour, treatment and delivery timing.", href: "/gemstones/#gem-buy", action: "Request a quote" },
      { title: "Supply gemstones", text: "Share your stock, available quantities and any origin or lab documentation.", href: "/gemstones/#gem-sell", action: "Introduce your supply" },
      { title: "Browse listings", text: "Check the marketplace for approved listings. Ask about tanzanite, sapphire, ruby or emerald.", href: "/gemstones/#market-listings-title", action: "Browse the catalogue" },
    ],
  },
  "investment-opportunities": {
    title: "Investment Opportunities",
    lead: "Discuss trade finance, mine development or equipment investment.",
    photo: fieldPhotos.equipment,
    sectionTitle: "Investment enquiries",
    cards: [
      { title: "Trade finance", text: "Outline the sourcing activity, capital range and financing structure.", href: "/investment-opportunities/#gold-investment", action: "Submit a finance proposal" },
      { title: "Prospecting and mine development", text: "Include the site, licence, exploration stage, work plan and budget.", href: "/investment-opportunities/#gold-investment", action: "Introduce a project" },
      { title: "Equipment investment", text: "Explore equipment for prospecting, mine development, and mineral processing.", href: "/investment-opportunities/#mining-equipment", action: "Explore equipment" },
      { title: "Strategic collaboration", text: "Explore a joint venture, market access, technical support or long-term sourcing.", href: "/partnerships/", action: "Explore partnerships" },
    ],
    note: "We review proposals individually. Investment discussions are subject to due diligence and carry risk.",
  },
  "suppliers-buyers": {
    title: "Gold & Gemstone Marketplace",
    lead: "Browse approved listings or submit a trade enquiry.",
  },
  partnerships: {
    title: "Strategic Partnerships",
    lead: "Work with us on sourcing, mining projects and site services.",
    photo: { src: "/editorial-field.webp", alt: "Illustration of a mining landscape" },
    sectionTitle: "Ways to partner",
    cards: [
      { title: "Sourcing and distribution", text: "Describe your materials, markets and proposed scope.", href: "/partnerships/#partnership", action: "Propose a sourcing partnership" },
      { title: "Projects and joint ventures", text: "Share the location, project stage, parties and responsibilities.", href: "/partnerships/#partnership", action: "Propose a joint venture" },
      { title: "Equipment and site services", text: "Outline your region and capacity for excavation, crushing, pumping or other site services.", href: "/partnerships/#partnership", action: "Propose an equipment partnership" },
    ],
  },
  media: {
    title: "Media Centre",
    lead: "Watch our introductions and explore mining and gemstone imagery.",
  },
  "investor-centre": {
    title: "Investor Centre",
    lead: "Company information, investor materials and project enquiries.",
    sectionTitle: "Investor resources",
    cards: [
      { title: "Private Investor Portal", text: "Sign in with your approved account or request access.", href: "/investor-portal/", action: "Open Investor Portal" },
      { title: "Company profile", text: "An overview of our business, leadership and locations.", href: "/kaunga-company-profile.pdf", action: "Download profile (PDF)" },
      { title: "Presentations and summaries", text: "Request the materials you need for an opportunity under review.", href: "/contact/#documents", action: "Request investor materials" },
      { title: "Project proposals", text: "Discuss a potential investment or project collaboration.", href: "/investment-opportunities/#gold-investment", action: "Submit an investment proposal" },
      { title: "Mining equipment", text: "Explore crushers, water pumps, drilling rigs, and smelting equipment for project proposals.", href: "/investment-opportunities/#mining-equipment", action: "View equipment gallery" },
      { title: "Due diligence", text: "Ask about registration, licences, provenance or export records.", href: "/contact/#documents", action: "Discuss documentation" },
    ],
  },
  contact: {
    title: "Contact Us",
    lead: "Send an enquiry or contact our team directly.",
  },
};

const miningEquipment = [
  { title: "Rock crushers", image: "/equipment-jaw-crusher.webp", alt: "Illustration of a mobile jaw crusher with a feed hopper and conveyor", description: "Prepare ore for processing. Include your expected feed size and throughput in the proposal." },
  { title: "Water pumps", image: "/equipment-water-pump.webp", alt: "Illustration of a portable dewatering pump beside a mine sump", description: "Support mine dewatering and site water management. Include the pumping distance and site conditions." },
  { title: "Exploration drilling rigs", image: "/equipment-drill-rig.webp", alt: "Illustration of a tracked exploration drill rig at a field site", description: "Support prospecting and sampling programmes. Share the project stage, location, and drilling scope." },
  { title: "Smelting equipment", image: "/equipment-smelting-furnace.webp", alt: "Illustration of an induction furnace and extraction hood in a metallurgical workshop", description: "Discuss processing equipment for an appropriate facility. Include capacity, power, and site requirements." },
];

const purchaseSteps = [
  { title: "Send your requirement", text: "Share form, purity, quantity, destination and timing." },
  { title: "Review the supply", text: "Check availability, origin, assay and relevant licences or trade documents." },
  { title: "Agree written terms", text: "Confirm price, currency, payment, inspection and delivery." },
];

export function generateStaticParams() {
  return Object.keys(pages).filter((section) => !["admin", "enquiry"].includes(section) || process.env.NEXT_PUBLIC_KAUNGA_PLATFORM === "true").map((section) => ({ section }));
}

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  if (!Object.hasOwn(pages, section)) return {};
  const page = pages[section];
  return { ...pageMetadata("/" + section + "/", page.title, page.lead), ...(["admin", "enquiry"].includes(section) ? { robots: { index: false, follow: false } } : {}) };
}

export default async function OpportunityPage({ params }: Props) {
  const { section } = await params;
  if (!Object.hasOwn(pages, section) || (["admin", "enquiry"].includes(section) && process.env.NEXT_PUBLIC_KAUNGA_PLATFORM !== "true")) notFound();
  const detail = pages[section];
  if (section === "enquiry") {
    return <main id="main" data-enquiry-embed className="shell section">
      <EnquiryForm />
    </main>;
  }

  return (
    <main id="main" className="resources-site commercial-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs("/" + section + "/", detail.title)).replace(/</g, "\\u003c") }} />
      <header className="commercial-heading" data-photo={Boolean(detail.photo)}>
        <div className="shell commercial-heading-inner">
          <div className="commercial-heading-copy">
            <h1>{detail.title}</h1>
            <p>{detail.lead}</p>
            {section === "gold" && <div className="commercial-quick-links">
              <a href="#purchase-payment">Purchase and payment <span aria-hidden="true">↓</span></a>
              <a href="#cadastre-maps">Official cadastre maps <span aria-hidden="true">↓</span></a>
            </div>}
            {section === "gemstones" && <div className="commercial-quick-links">
              <a href="#gem-buy">Request a quote <span aria-hidden="true">↓</span></a>
              <a href="#gem-sell">Sell gemstones <span aria-hidden="true">↓</span></a>
            </div>}
            {section === "investment-opportunities" && <div className="commercial-quick-links">
              <a href="#mining-equipment">Mining equipment <span aria-hidden="true">↓</span></a>
            </div>}
          </div>
          {detail.photo && (
            <div className="commercial-heading-photo">
              <Image src={sitePath(detail.photo.src)} alt={detail.photo.alt} fill priority sizes="(max-width: 680px) 100vw, 50vw" />
            </div>
          )}
        </div>
      </header>

      <div className="shell commercial-body">
        {detail.cards && (
          <section aria-labelledby="commercial-actions-heading">
            <h2 className="commercial-section-title" id="commercial-actions-heading">{detail.sectionTitle}</h2>
            <div
              className="commercial-action-grid"
              data-three={detail.cards.length === 3}
              data-gemstones={section === "gemstones"}
              data-investor={section === "investor-centre"}
            >
              {detail.cards.map(({ title, text, href, action }) => (
                <article key={title} className="commercial-action">
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <a className="commercial-link" href={sitePath(href)}>
                    {action}<span aria-hidden="true">→</span>
                  </a>
                </article>
              ))}
            </div>
            {detail.note && <p className="commercial-note">{detail.note}</p>}
          </section>
        )}

        {section === "gold" && (
          <section className="commercial-purchase" id="purchase-payment" aria-labelledby="purchase-heading">
            <h2 className="commercial-section-title" id="purchase-heading">Purchase and payment</h2>
            <ol className="commercial-steps">
              {purchaseSteps.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <p className="commercial-note">Terms are agreed per transaction after review.</p>
          </section>
        )}
        {section === "investment-opportunities" && (
          <section id="mining-equipment" aria-labelledby="mining-equipment-heading">
            <div className="resource-section-heading">
              <div>
                <h2 id="mining-equipment-heading">Mining and processing equipment</h2>
                <p className="intro">Explore equipment for investment or project proposals, from exploration and excavation to processing.</p>
              </div>
              <a className="resource-text-link" href="#gold-investment">Discuss equipment investment <span aria-hidden="true">→</span></a>
            </div>
            <div className="platform-grid">
              {miningEquipment.map(({ title, image, alt, description }) => (
                <article className="resource-card" key={image}>
                  <Image src={sitePath(image)} alt={alt} width={1200} height={800} sizes="(max-width: 650px) 100vw, 50vw" />
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        {(section === "gold" || section === "investment-opportunities") && <Cadastre />}
        {section === "gemstones" && (
          <section className="cut-stone-section" aria-labelledby="cut-stone-title">
            <div className="cut-stone-photo">
              <Image src={sitePath("/faceted-garnets.webp")} alt="Illustration of faceted garnets and tanzanite on gemstone parcel paper" fill sizes="(max-width: 680px) 100vw, 50vw" />
            </div>
            <div className="cut-stone-copy">
              <h2 id="cut-stone-title">Faceted and polished gemstones</h2>
              <p>Tell us the stone, colour, cut and carat range you want. For matching sets or wholesale quantities, include size tolerances and any treatment or lab report requirements.</p>
              <a className="commercial-link" href="#gem-buy">Request a sourcing quote <span aria-hidden="true">→</span></a>
            </div>
          </section>
        )}
        {(section === "gold" || section === "gemstones") && <CommercialCatalogue section={section} />}
        {(section === "gold" || section === "gemstones" || section === "investment-opportunities" || section === "partnerships") && <CommercialForms section={section} />}
        {section === "market-intelligence" && <MarketIntelligence />}
        {(section === "privacy" || section === "terms") && <CommercialPolicy section={section} />}
        {section === "admin" && <AdminConsole />}
        {section === "suppliers-buyers" && <Marketplace />}
        {section === "media" && <div className="about-media commercial-media"><IntroVideos /><Slideshow /></div>}
        {section === "contact" && (
          <div className="commercial-contact">
            <section aria-labelledby="contact-enquiry-title">
              <div className="platform-heading">
                <h2 id="contact-enquiry-title">Send an enquiry</h2>
              </div>
              <EnquiryForm />
            </section>
            <aside className="commercial-contact-details" aria-label="Company contact details">
              <h2>Get in touch</h2>
              <a href={"mailto:" + email}>{email}</a>
              <ul className="commercial-phone-list">
                {phoneNumbers.map(([label, phone]) => <li key={phone}><a href={"tel:" + phone}>{label}</a></li>)}
              </ul>
              <h3>Our locations</h3>
              <ul className="commercial-location-list">
                {locations.map(({ town, county }) => (
                  <li key={town}><strong>{town}</strong><span>{county}, Kenya</span> <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(town + ", " + county + ", Kenya")}>View town on map</a></li>
                ))}
              </ul>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
