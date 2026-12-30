import Image from "next/image";
import { fieldPhotos } from "./field-photos";
import HomeGemstones from "./home-gemstones";
import { pathways } from "./opportunities";
import { sitePath } from "./site-path";
import "./home.css";

const pathwayPresentation = {
  "/gold/": { description: "Purchase, supply and project enquiries.", image: "/editorial-gold.webp" },
  "/gemstones/": { description: "Source or offer rough and polished stones.", image: "/specimen-tsavorite.webp" },
  "/partnerships/": { description: "Discuss joint ventures, equipment and site services.", image: fieldPhotos.equipment.src },
} as const;

export default function Home() {
  return (
    <main id="main" className="kaunga-home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="shell home-hero-layout">
          <div className="home-hero-copy">
            <p className="home-company">Kaunga &amp; Son Gems Limited</p>
            <h1 id="home-title">Gemstone trading<span>&amp; gold opportunities</span></h1>
            <p>A trading company and a point of contact for gold investors, suppliers, international buyers and strategic partners. Based in Kenya.</p>
            <div className="home-actions">
              <a className="home-action-primary" href="#opportunities">Explore opportunities <span aria-hidden="true">↓</span></a>
              <a className="home-action-secondary" href={sitePath("/contact/")}>Make an enquiry</a>
            </div>
          </div>
          <div className="home-hero-image">
            <Image src={sitePath(fieldPhotos.gold.src)} alt="" fill priority sizes="(max-width: 760px) 100vw, 55vw" />
          </div>
        </div>
      </section>

      <section className="shell home-opportunities" id="opportunities" aria-labelledby="pathways-title">
        <h2 id="pathways-title">Explore opportunities</h2>
        <div className="home-pathways">
          {pathways.map(({ label, href }) => (
            <article className="home-pathway" id={href.slice(1, -1)} key={href}>
              <a href={sitePath(href)}>
                <div className="home-pathway-image">
                  <Image src={sitePath(pathwayPresentation[href].image)} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" />
                </div>
                <div className="home-pathway-copy">
                  <div>
                    <h3>{label}</h3>
                    <p>{pathwayPresentation[href].description}</p>
                  </div>
                  <span className="home-pathway-arrow" aria-hidden="true">↗</span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </section>

      <HomeGemstones />

      <section className="resource-investors home-investors" id="investors" aria-labelledby="home-investors-title">
        <div className="shell section resource-two-columns">
          <div>
            <p className="resource-eyebrow">Investor Centre</p>
            <h2 id="home-investors-title">Start an investment conversation</h2>
            <p>Tell us about your interest in gold sourcing, trade finance, exploration or a strategic partnership. Include the region and investment structure you have in mind.</p>
          </div>
          <div className="resource-actions">
            <a className="resource-button" href={sitePath("/contact/#gold-investment")}>Submit an Investment Proposal</a>
            <a className="resource-button resource-button-outline" href={sitePath("/investor-centre/")}>Visit Investor Centre</a>
          </div>
        </div>
      </section>

      <section className="shell home-work" aria-labelledby="work-title">
        <h2 id="work-title">Work with us</h2>
        <div className="home-work-links">
          <a href={sitePath("/suppliers-buyers/")}>
            <span>Marketplace</span><span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </main>
  );
}
