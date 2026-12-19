import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import IntroVideos from "../about/intro-videos";
import Slideshow from "../about/slideshow";
import { companyName, email, locations, phoneNumbers } from "../company";
import EnquiryForm from "../enquiry-form";
import { sitePath } from "../site-path";

type Card = { title: string; text: string; href?: string; action?: string };
type Page = { title: string; lead: string; image?: string; cards?: Card[]; note?: string };

const pages: Record<string, Page> = {
  gold: {
    title: "Gold Opportunities",
    lead: "One starting point for gold buyers, suppliers, investors and project partners.",
    image: "/gold.webp",
    cards: [
      { title: "Buy gold", text: "Share your target quantity, form, purity, destination and delivery requirements.", href: "/contact/#gold-buy", action: "Send a Purchase Enquiry" },
      { title: "Supply gold", text: "Introduce your company and describe your available supply, origin and supporting documents.", href: "/contact/#gold-supply", action: "Send a Supply Enquiry" },
      { title: "Invest or finance", text: "Describe your capital range, preferred geography and investment structure, including trading finance or exploration interests.", href: "/contact/#gold-investment", action: "Submit an Investment Proposal" },
      { title: "Propose a project or joint venture", text: "Share the project location, current stage and the commercial relationship you are seeking.", href: "/contact/#partnership", action: "Propose a Partnership" },
    ],
    note: "Supply, purchases and project proposals are reviewed individually. Availability, source, relevant licences and transaction documentation are confirmed during due diligence.",
  },
  gemstones: {
    title: "Gemstone Trading",
    lead: "Source gemstones or introduce your stock for commercial review. We welcome international enquiries for rough and polished material.",
    image: "/gemstone.webp",
    cards: [
      { title: "Buyer sourcing and RFQs", text: "Specify the gemstone, form, weight, colour, treatment requirements, destination and delivery timing.", href: "/contact/#gem-buy", action: "I Want to Buy Gemstones" },
      { title: "Seller and wholesale enquiries", text: "Tell us what you sell, the quantity available and what origin, treatment or laboratory documentation you can provide.", href: "/contact/#gem-sell", action: "I Want to Sell Gemstones" },
      { title: "Catalogue and availability", text: "Ask about stones such as tanzanite, sapphire, ruby or emerald. We discuss current availability and any supporting reports in response to your requirements." },
    ],
    note: "The imagery illustrates gemstone types and forms. Request a quote for current supply and stone specifications.",
  },
  "investment-opportunities": {
    title: "Investment Opportunities",
    lead: "Share your investment thesis, preferred geography and the role you want to play.",
    cards: [
      { title: "Trading and sourcing finance", text: "Outline the commercial activity, proposed capital range and financing structure.", href: "/contact/#gold-investment", action: "Submit a Financing Proposal" },
      { title: "Mining and exploration proposals", text: "Share the project jurisdiction, development stage, available documentation and partnership interests.", href: "/contact/#gold-investment", action: "Introduce a Project" },
      { title: "Strategic collaboration", text: "Discuss a joint venture, market access, technical support or a long-term sourcing relationship.", href: "/partnerships/", action: "Explore Partnerships" },
    ],
    note: "These are enquiry pathways. Each proposal requires its own review. No investment return is guaranteed.",
  },
  "suppliers-buyers": {
    title: "Suppliers & Buyers",
    lead: "Use the right enquiry for what you need to buy or can supply. Include a company name and business contact so we can follow up.",
    cards: [
      { title: "Gold buyers", text: "Send your purchase specifications, required quantity and destination.", href: "/contact/#gold-buy", action: "Send Purchase Requirements" },
      { title: "Gold suppliers", text: "Introduce your business, available quantity and proposed terms.", href: "/contact/#gold-supply", action: "Introduce Your Supply" },
      { title: "Gemstone buyers", text: "Request a sourcing review or quotation for individual stones or wholesale lots.", href: "/contact/#gem-buy", action: "Request a Quote" },
      { title: "Gemstone sellers", text: "Share details of rough or polished stock and any available documentation.", href: "/contact/#gem-sell", action: "Introduce Your Gemstones" },
    ],
  },
  partnerships: {
    title: "Strategic Partnerships",
    lead: "Introduce your organisation and the commercial relationship you want to explore with Kaunga & Son Gems Limited.",
    cards: [
      { title: "Sourcing and distribution", text: "Outline the material, markets and proposed scope of a sourcing or distribution relationship.", href: "/contact/#partnership", action: "Propose a Commercial Partnership" },
      { title: "Projects and joint ventures", text: "Describe the project stage, location, parties and proposed division of responsibilities.", href: "/contact/#partnership", action: "Submit a Joint Venture Enquiry" },
    ],
  },
  media: {
    title: "Media Centre",
    lead: "Watch company introductions and browse illustrative gemstone and gold imagery.",
  },
  "investor-centre": {
    title: "Investor Centre",
    lead: "Learn about the company, request investor materials and start a conversation about a proposal.",
    cards: [
      { title: "Private Investor Portal", text: "Sign in to the restricted document room with your approved account, or request access.", href: "/investor-portal/", action: "Open Investor Portal" },
      { title: "Company profile", text: "Download an overview of the business, leadership, locations and commercial enquiry pathways.", href: "/kaunga-company-profile.pdf", action: "Download Company Profile (PDF)" },
      { title: "Presentations and opportunity summaries", text: "Tell us what material you would like to review. Where available, sharing is subject to the nature of the enquiry and any appropriate confidentiality arrangements.", href: "/contact/#documents", action: "Request Investor Materials" },
      { title: "Project enquiries", text: "Discuss a potential investment or project collaboration directly with the company.", href: "/contact/#gold-investment", action: "Submit an Investment Proposal" },
      { title: "Due diligence and provenance", text: "Ask about documentation relevant to a specific proposal, such as registration, licences, provenance or export records.", href: "/contact/#documents", action: "Discuss Documentation" },
    ],
  },
  contact: {
    title: "Contact Us",
    lead: "Tell us what you are looking to buy, supply, finance or develop.",
  },
};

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
    <main id="main" className="resources-site">
      <header className="resource-page-header">
        <div className="shell section resource-two-columns">
          <div>
            <h1>{detail.title}</h1>
            <p>{detail.lead}</p>
          </div>
          {detail.image && <Image src={sitePath(detail.image)} alt="Illustrative mineral specimen" width={520} height={260} priority sizes="(max-width: 760px) 100vw, 45vw" />}
        </div>
      </header>

      <div className="shell section resource-section">
        {detail.cards && (
          <div className="resource-detail-cards">
            {detail.cards.map((card) => (
              <article key={card.title}>
                <h2>{card.title}</h2>
                <p>{card.text}</p>
                {card.href && <a className="resource-text-link" href={sitePath(card.href)}>{card.action}</a>}
              </article>
            ))}
          </div>
        )}
        {detail.note && <p className="resource-note">{detail.note}</p>}
        {section === "media" && <div className="about-media"><IntroVideos /><Slideshow /></div>}
        {section === "contact" && (
          <div className="resource-contact">
            <EnquiryForm />
            <aside aria-label="Company contact details">
              <h2>Get in touch</h2>
              <p><a href={"mailto:" + email}>{email}</a></p>
              <ul>{phoneNumbers.map(([label, phone]) => <li key={phone}><a href={"tel:" + phone}>{label}</a></li>)}</ul>
              <h3>Our locations</h3>
              <ul>{locations.map(({town, county}) => <li key={town}>{town}, {county}, Kenya</li>)}</ul>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
