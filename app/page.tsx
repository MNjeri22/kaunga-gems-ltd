import Image from "next/image";
import { fieldPhotos, FieldPhotoCredit } from "./field-photos";
import { pathways } from "./opportunities";
import { sitePath } from "./site-path";

export default function Home() {
  return (
    <main id="main" className="resources-site">
      <section className="resource-hero" aria-labelledby="home-title">
        <div className="resource-hero-visual">
          <Image className="resource-hero-art" src={sitePath(fieldPhotos.gold.src)} alt="" fill priority sizes="100vw" />
        </div>
        <div className="shell resource-hero-inner">
          <p className="resource-eyebrow">Kaunga &amp; Son Gems Limited · Dealers in gemstones</p>
          <h1 id="home-title">Precious Resources.<br /><em>Global Opportunities.</em></h1>
          <p className="resource-lead">A Kenyan gemstone trading company and a point of contact for gold investors, suppliers, international buyers and strategic partners.</p>
          <div className="resource-actions">
            <a className="resource-button" href="#opportunities">Explore Opportunities</a>
            <a className="resource-button resource-button-outline" href={sitePath("/partnerships/")}>Become a Partner</a>
          </div>
        </div>
      </section>

      <section className="shell section resource-section" id="opportunities" aria-labelledby="pathways-title">
        <div className="resource-section-heading">
          <h2 id="pathways-title">Explore our business</h2>
          <p>Tell us what you want to source, supply or develop. We’ll review your enquiry and discuss the next steps.</p>
        </div>
        <div className="resource-cards">
          {pathways.map(({label, href, photo, summary}) => (
            <article className="resource-card" id={href.slice(1, -1)} key={href}>
              <figure>
                <Image src={sitePath(photo.src)} alt={photo.alt} width={540} height={320} sizes="(max-width: 760px) 100vw, 33vw" />
                <FieldPhotoCredit photo={photo} />
              </figure>
              <div>
                <h3><a href={sitePath(href)}>{label}</a></h3>
                <p>{summary}</p>
                <a className="resource-text-link" href={sitePath(href)} aria-label={"Explore " + label}>Explore</a>
              </div>
            </article>
          ))}
        </div>
        <p className="resource-caption">Field photography shows industry activity at independently documented sites.</p>
      </section>

      <section className="resource-investors" id="investors" aria-labelledby="investors-title">
        <div className="shell section resource-two-columns">
          <div>
            <p className="resource-eyebrow">Investor Centre</p>
            <h2 id="investors-title">Start an investment conversation</h2>
            <p>Outline your interest in gold sourcing, trading finance, exploration or a strategic partnership. Share the region and structure you have in mind.</p>
          </div>
          <div className="resource-actions">
            <a className="resource-button" href={sitePath("/contact/#gold-investment")}>Submit an Investment Proposal</a>
            <a className="resource-button resource-button-outline" href={sitePath("/investor-centre/")}>Visit Investor Centre</a>
          </div>
        </div>
      </section>

      <section className="shell section resource-section" aria-labelledby="process-title">
        <h2 id="process-title">How to work with us</h2>
        <ol className="resource-process">
          <li><h3>Send your brief</h3><p>Tell us who you represent and what you are looking to buy, supply or finance.</p></li>
          <li><h3>Discuss fit</h3><p>We review the enquiry and identify the details and documents needed for a follow-up.</p></li>
          <li><h3>Agree next steps</h3><p>Availability, provenance, licensing and transaction terms are checked as applicable before proceeding.</p></li>
        </ol>
        <a className="resource-text-link" href={sitePath("/suppliers-buyers/")}>Explore buyer and supplier enquiries</a>
      </section>
    </main>
  );
}
