import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import IntroVideos from "../about/intro-videos";
import Slideshow from "../about/slideshow";
import Cadastre from "../cadastre";
import { companyName, email, locations, phoneNumbers } from "../company";
import EnquiryForm from "../enquiry-form";
import { fieldPhotos } from "../field-photos";
import Marketplace from "../marketplace";
import { sitePath } from "../site-path";
import "../sections.css";

type Card = { title: string; text: string; href: string; action: string };
type Page = { title: string; lead: string; photo?: { src: string; alt: string }; cards?: Card[]; sectionTitle?: string; note?: string };

const pages: Record<string, Page> = {
  gold: {
    title: "Gold Opportunities",
    lead: "Gold purchase, supply and project enquiries.",
    photo: { src: "/editorial-gold.webp", alt: "Illustration of gloved hands inspecting gold-bearing rock" },
    sectionTitle: "Gold enquiries",
    cards: [
      { title: "Buy gold", text: "Share the form, purity, quantity and delivery details you need.", href: "/suppliers-buyers/#gold-buy", action: "Purchase enquiry" },
      { title: "Supply gold", text: "Introduce your business, available supply and origin documents.", href: "/suppliers-buyers/#gold-supply", action: "Supply enquiry" },
      { title: "Finance a proposal", text: "Outline your capital range, preferred geography and investment structure.", href: "/contact/#gold-investment", action: "Investment enquiry" },
      { title: "Propose a joint venture", text: "Share the site, project stage and partnership you’re looking for.", href: "/contact/#partnership", action: "Partnership enquiry" },
    ],
  },
  gemstones: {
    title: "Gemstone Trading",
    lead: "Buy or supply rough and polished gemstones.",
    photo: { src: "/specimen-emerald.webp", alt: "Illustration of rough emerald crystals in their host rock" },
    sectionTitle: "Gemstone enquiries",
    cards: [
      { title: "Buy gemstones", text: "Specify the stone, form, weight, colour, treatment and delivery timing.", href: "/suppliers-buyers/#gem-buy", action: "Request a quote" },
      { title: "Supply gemstones", text: "Share your stock, available quantities and any origin or lab documentation.", href: "/suppliers-buyers/#gem-sell", action: "Introduce your supply" },
      { title: "Browse listings", text: "Check the marketplace for approved listings. Ask about tanzanite, sapphire, ruby or emerald.", href: "/suppliers-buyers/#market-listings-title", action: "View the marketplace" },
    ],
  },
  "investment-opportunities": {
    title: "Investment Opportunities",
    lead: "Discuss trade finance, mine development or equipment investment.",
    photo: fieldPhotos.equipment,
    sectionTitle: "Investment enquiries",
    cards: [
      { title: "Trade finance", text: "Outline the sourcing activity, capital range and financing structure.", href: "/contact/#gold-investment", action: "Submit a finance proposal" },
      { title: "Prospecting and mine development", text: "Include the site, licence, exploration stage, work plan and budget.", href: "/contact/#gold-investment", action: "Introduce a project" },
      { title: "Equipment investment", text: "Propose excavators, crushers or pumps. Include costs, maintenance and operating responsibilities.", href: "/contact/#gold-investment", action: "Discuss equipment investment" },
      { title: "Strategic collaboration", text: "Explore a joint venture, market access, technical support or long-term sourcing.", href: "/partnerships/", action: "Explore partnerships" },
    ],
    note: "We review each proposal individually. Investment returns are not guaranteed.",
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
      { title: "Sourcing and distribution", text: "Describe your materials, markets and proposed scope.", href: "/contact/#partnership", action: "Propose a sourcing partnership" },
      { title: "Projects and joint ventures", text: "Share the location, project stage, parties and responsibilities.", href: "/contact/#partnership", action: "Propose a joint venture" },
      { title: "Equipment and site services", text: "Outline your region and capacity for excavation, crushing, pumping or other site services.", href: "/contact/#partnership", action: "Propose an equipment partnership" },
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
      { title: "Project proposals", text: "Discuss a potential investment or project collaboration.", href: "/contact/#gold-investment", action: "Submit an investment proposal" },
      { title: "Due diligence", text: "Ask about registration, licences, provenance or export records.", href: "/contact/#documents", action: "Discuss documentation" },
    ],
  },
  contact: {
    title: "Contact Us",
    lead: "Send an enquiry or contact our team directly.",
  },
};

const purchaseSteps = [
  { title: "Send your requirement", text: "Share form, purity, quantity, destination and timing." },
  { title: "Review the supply", text: "Check availability, origin, assay and relevant licences or trade documents." },
  { title: "Agree written terms", text: "Confirm price, currency, payment, inspection and delivery." },
];

export function generateStaticParams() {
  return Object.keys(pages).map((section) => ({ section }));
}

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pages[(await params).section];
  return page ? { title: page.title + " | " + companyName, description: page.lead } : {};
}

export default async function OpportunityPage({ params }: Props) {
  const { section } = await params;
  const detail = pages[section];
  if (!detail) notFound();

  return (
    <main id="main" className="resources-site commercial-page">
      <header className="commercial-heading" data-photo={Boolean(detail.photo)}>
        <div className="shell commercial-heading-inner">
          <div className="commercial-heading-copy">
            <h1>{detail.title}</h1>
            <p>{detail.lead}</p>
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
        {(section === "gold" || section === "investment-opportunities") && <Cadastre />}
        {section === "suppliers-buyers" && <Marketplace />}
        {section === "media" && <div className="about-media commercial-media"><IntroVideos /><Slideshow /></div>}
        {section === "contact" && (
          <div className="commercial-contact">
            <EnquiryForm />
            <aside className="commercial-contact-details" aria-label="Company contact details">
              <h2>Get in touch</h2>
              <a href={"mailto:" + email}>{email}</a>
              <ul className="commercial-phone-list">
                {phoneNumbers.map(([label, phone]) => <li key={phone}><a href={"tel:" + phone}>{label}</a></li>)}
              </ul>
              <h3>Our locations</h3>
              <ul className="commercial-location-list">
                {locations.map(({ town, county }) => (
                  <li key={town}><strong>{town}</strong><span>{county}, Kenya</span></li>
                ))}
              </ul>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
