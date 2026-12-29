import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import IntroVideos from "../about/intro-videos";
import Slideshow from "../about/slideshow";
import { companyName, email, locations, phoneNumbers } from "../company";
import Cadastre from "../cadastre";
import { fieldPhotos, FieldPhotoCaption, type FieldPhoto } from "../field-photos";
import EnquiryForm from "../enquiry-form";
import Marketplace from "../marketplace";
import { sitePath } from "../site-path";

type Card = { title: string; text: string; href?: string; action?: string };
type Page = { title: string; lead: string; photo?: FieldPhoto; cards?: Card[]; note?: string };

const pages: Record<string, Page> = {
  gold: {
    title: "Gold Opportunities",
    lead: "Enquire about buying or supplying gold, or bring us a mining, prospecting or equipment proposal.",
    photo: fieldPhotos.gold,
    cards: [
      { title: "Buy gold", text: "Share your target quantity, form, purity, destination and delivery requirements.", href: "/suppliers-buyers/#gold-buy", action: "Send a Purchase Enquiry" },
      { title: "Supply gold", text: "Introduce your company and describe your available supply, origin and supporting documents.", href: "/suppliers-buyers/#gold-supply", action: "Send a Supply Enquiry" },
      { title: "Invest or finance", text: "Describe your capital range, preferred geography and investment structure, including trading finance or exploration interests.", href: "/contact/#gold-investment", action: "Submit an Investment Proposal" },
      { title: "Propose a project or joint venture", text: "Share the project location, current stage and the commercial relationship you are seeking.", href: "/contact/#partnership", action: "Propose a Partnership" },
    ],
    note: "Supply, purchases and project proposals are reviewed individually. Availability, source, relevant licences and transaction documentation are confirmed during due diligence.",
  },
  gemstones: {
    title: "Gemstone Trading",
    lead: "Source gemstones or introduce your stock for commercial review. We welcome international enquiries for rough and polished material.",
    photo: fieldPhotos.gems,
    cards: [
      { title: "Buyer sourcing and RFQs", text: "Specify the gemstone, form, weight, colour, treatment requirements, destination and delivery timing.", href: "/suppliers-buyers/#gem-buy", action: "I Want to Buy Gemstones" },
      { title: "Seller and wholesale enquiries", text: "Tell us what you sell, the quantity available and what origin, treatment or laboratory documentation you can provide.", href: "/suppliers-buyers/#gem-sell", action: "I Want to Sell Gemstones" },
      { title: "Catalogue and availability", text: "Ask about stones such as tanzanite, sapphire, ruby or emerald. We discuss current availability and any supporting reports in response to your requirements." },
    ],
    note: "Request a quote for current availability and stone specifications. Include any origin, treatment or lab-report requirements in your enquiry.",
  },
  "investment-opportunities": {
    title: "Investment Opportunities",
    lead: "Discuss prospecting, mine development or equipment investment and tell us how you would like to participate.",
    photo: fieldPhotos.equipment,
    cards: [
      { title: "Trading and sourcing finance", text: "Outline the commercial activity, proposed capital range and financing structure.", href: "/contact/#gold-investment", action: "Submit a Financing Proposal" },
      { title: "Prospecting and mine development", text: "Describe the site, licence reference, exploration stage, work plan and budget. Explain what work has been done and what the proposed funding would support.", href: "/contact/#gold-investment", action: "Introduce a Project" },
      { title: "Equipment investment", text: "Bring a proposal for excavators, crushers or water pumps. Include specifications, intended site, indicative costs, maintenance and operating responsibilities.", href: "/contact/#gold-investment", action: "Discuss Equipment Investment" },
      { title: "Strategic collaboration", text: "Discuss a joint venture, market access, technical support or a long-term sourcing relationship.", href: "/partnerships/", action: "Explore Partnerships" },
    ],
    note: "These are enquiry pathways. Each proposal requires its own review. No investment return is guaranteed.",
  },
  "suppliers-buyers": {
    title: "Gold & Gemstone Marketplace",
    lead: "Submit buying requirements or introduce your supply to Kaunga & Son Gems Limited. Our team reviews businesses and trade documentation before publishing a listing.",
    photo: fieldPhotos.gems,
  },
  partnerships: {
    title: "Strategic Partnerships",
    lead: "Introduce your organisation and the commercial relationship you want to explore with Kaunga & Son Gems Limited.",
    photo: fieldPhotos.equipment,
    cards: [
      { title: "Sourcing and distribution", text: "Outline the material, markets and proposed scope of a sourcing or distribution relationship.", href: "/contact/#partnership", action: "Propose a Commercial Partnership" },
      { title: "Projects and joint ventures", text: "Describe the project stage, location, parties and proposed division of responsibilities.", href: "/contact/#partnership", action: "Submit a Joint Venture Enquiry" },
      { title: "Equipment and site services", text: "Describe the excavation, crushing, pumping or other support you can provide, including your operating region and equipment capacity.", href: "/contact/#partnership", action: "Propose an Equipment Partnership" },
    ],
  },
  media: {
    title: "Media Centre",
    lead: "Watch our introductions and browse illustrations of mining and gemstone work.",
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
          {detail.photo && (
            <figure>
              <Image src={sitePath(detail.photo.src)} alt={detail.photo.alt} width={650} height={375} priority sizes="(max-width: 760px) 100vw, 45vw" />
              <FieldPhotoCaption photo={detail.photo} />
            </figure>
          )}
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
        {section === "gold" && (
          <section className="resource-subsection" id="purchase-payment" aria-labelledby="purchase-heading">
            <h2 id="purchase-heading">Gold purchase and payment process</h2>
            <p className="resource-note">Purchase and payment terms are agreed for each transaction after review. Submit an enquiry to begin.</p>
            <ol className="resource-process">
              <li><h3>Share the requirement</h3><p>Include the gold form, target purity, quantity, delivery location and timing.</p></li>
              <li><h3>Review supply</h3><p>Discuss availability and review supplier details, origin records and any assay documents relevant to the proposed purchase.</p></li>
              <li><h3>Agree written terms</h3><p>Confirm the price, currency, payment method and timing, inspection and delivery responsibilities in writing.</p></li>
            </ol>
            <a className="resource-text-link" href={sitePath("/suppliers-buyers/#gold-buy")}>Start a gold purchase enquiry</a>
          </section>
        )}
        {(section === "gold" || section === "investment-opportunities") && <Cadastre />}
        {section === "suppliers-buyers" && <Marketplace />}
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
