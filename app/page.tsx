import Image from "next/image";
import HomeGemstones from "./home-gemstones";
import { Newsletter } from "./enquiry-form";
import { sitePath } from "./site-path";
import { pageMetadata } from "./seo";
import "./home.css";

export const metadata = pageMetadata("/", "Precious Resources. Global Opportunities.", "Kaunga & Son Gems Ltd connects international gemstone buyers, gold investors, mineral suppliers and commercial partners from Kenya.");

const sectors = [
  { title: "Gold Opportunities", href: "/gold/", image: "/editorial-gold.webp", description: "Discuss gold purchasing, supply or project finance." },
  { title: "Gemstone Trading", href: "/gemstones/", image: "/specimen-tsavorite.webp", description: "Source rough and polished stones or introduce your supply." },
  { title: "Strategic Partnerships", href: "/partnerships/", image: "/editorial-field.webp", description: "Propose a joint venture, equipment partnership or distribution agreement." },
];

export default function Home() {
  return (
    <main id="main" className="kaunga-home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="shell home-hero-layout">
          <div className="home-hero-copy">
            <p className="home-company">Kaunga &amp; Son Gems Ltd <span>·</span> Kenya</p>
            <h1 id="home-title">Precious Resources.<br /><em>Global Opportunities.</em></h1>
            <p>Connecting gold investors, gemstone buyers, mineral suppliers and strategic partners through responsible sourcing, trusted relationships and international commercial opportunities.</p>
            <div className="home-actions">
              <a className="home-action-primary" href="#opportunities">Explore Opportunities <span aria-hidden="true">↓</span></a>
              <a className="home-action-secondary" href={sitePath("/partnerships/#partnership")}>Become a Business Partner <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="home-hero-visual">
            <div className="home-hero-image">
              <Image src={sitePath("/specimen-emerald.webp")} alt="Illustration of rough emerald crystals in host rock" fill preload sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 570px" />
            </div>
            <div className="home-hero-samples" aria-hidden="true">
              <div><Image src={sitePath("/editorial-gold.webp")} alt="" fill sizes="140px" /></div>
              <div><Image src={sitePath("/specimen-ruby.webp")} alt="" fill sizes="140px" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell home-opportunities" id="opportunities" aria-labelledby="pathways-title">
        <div className="home-section-heading">
          <div><p className="home-company">Gems for a Brighter Tomorrow</p><h2 id="pathways-title">Our business sectors</h2></div>
          <p>We are a Kenyan gemstone trading company and a point of contact for gold investors, suppliers, international buyers and strategic partners. <a href={sitePath("/about/")}>About Kaunga &amp; Son</a></p>
        </div>
        <div className="home-pathways">
          {sectors.map(({ title, href, image, description }) => (
            <article className="home-pathway" key={href}>
              <a href={sitePath(href)}>
                <div className="home-pathway-image"><Image src={sitePath(image)} alt="" fill sizes="(max-width: 700px) 93vw, 33vw" /></div>
                <div className="home-pathway-copy">
                  <div><h3>{title}</h3><p>{description}</p></div>
                  <span className="home-pathway-arrow" aria-hidden="true">↗</span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </section>

      <HomeGemstones />

      <section className="home-investors" id="investors" aria-labelledby="home-investors-title">
        <div className="shell section resource-two-columns">
          <div>
            <p className="home-company">Investor Centre</p>
            <h2 id="home-investors-title">Start an investment conversation</h2>
            <p>Tell us about the region, project stage, capital range and structure you have in mind. We welcome gold sourcing, trade finance, exploration and equipment proposals.</p>
          </div>
          <div className="resource-actions">
            <a className="resource-button" href={sitePath("/investment-opportunities/#gold-investment")}>Submit an Investment Proposal</a>
            <a className="resource-button resource-button-outline" href={sitePath("/investor-centre/")}>Visit Investor Centre</a>
          </div>
        </div>
      </section>

      <section className="shell section home-trade" aria-labelledby="trade-title">
        <div>
          <h2 id="trade-title">Working with buyers and suppliers</h2>
          <p>Share your buying requirements or available supply. We review the fit and discuss the records needed for the next step, including provenance, assay or treatment details where relevant.</p>
          <a className="home-gemstone-link" href={sitePath("/suppliers-buyers/")}>Visit the Marketplace <span aria-hidden="true">↗</span></a>
        </div>
        <div>
          <h2>Market intelligence</h2>
          <p>Find benchmark price sources and guides to trade documentation, coloured-stone reports and due diligence.</p>
          <a className="home-gemstone-link" href={sitePath("/market-intelligence/")}>Explore market resources <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      {process.env.NEXT_PUBLIC_KAUNGA_PLATFORM === "true" && <Newsletter />}

      <section className="home-closing">
        <div className="shell home-closing-inner">
          <h2>Have a business proposal?</h2>
          <a className="home-action-primary" href={sitePath("/partnerships/#partnership")}>Discuss a partnership <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
  );
}
