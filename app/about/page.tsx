import { pageMetadata } from "../seo";
import Image from "next/image";
import { companyName, managingDirector } from "../company";
import { fieldPhotos } from "../field-photos";
import { sitePath } from "../site-path";
import IntroVideos from "./intro-videos";
import Slideshow from "./slideshow";
import "./about.css";

export const metadata = pageMetadata("/about/", "About Us", "Meet Kaunga & Son Gems Limited, a Kenyan company focused on gemstone trading, gold enquiries and commercial partnerships.");

const tradeRoutes = [
  { title: "Gemstone Trading", href: "/gemstones/", photo: fieldPhotos.gems },
  { title: "Gold Opportunities", href: "/gold/", photo: fieldPhotos.gold },
];

export default function About() {
  return (
    <main id="main" className="company-profile">
      <section className="shell company-intro" aria-labelledby="about-heading">
        <div className="company-intro-copy">
          <h1 id="about-heading">{companyName}</h1>
          <p>Rooted in Kenya, we trade gemstones and welcome enquiries about gold supply, purchases and investment.</p>
          <a className="company-action" href="#leadership-team">
            Meet our leadership <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="company-intro-image">
          <Image src={sitePath("/editorial-gems.webp")} alt="Close-up of rough gemstones on a sorting surface" fill sizes="(max-width: 760px) 100vw, 50vw" priority />
        </div>
      </section>

      <section className="company-leadership" id="leadership-team" aria-labelledby="leadership-heading">
        <div className="shell company-leadership-grid">
          <h2 id="leadership-heading">Leadership and Team</h2>
          <article className="company-director">
            <h3>{managingDirector}</h3>
            <p className="company-role">Managing Director</p>
            <p>Daniel leads Kaunga &amp; Son Gems Limited, guiding its gemstone trading business and gold opportunities. He oversees the company’s relationships with buyers, suppliers and commercial partners.</p>
          </article>
        </div>
      </section>

      <section className="shell company-section" aria-labelledby="story-heading">
        <div className="company-section-heading">
          <h2 id="story-heading">Our Story</h2>
          <p>Gemstone trading is the foundation of our business. Based in Kenya, we work with buyers locally and abroad and welcome enquiries about gold and commercial partnerships.</p>
        </div>
        <div className="company-trades">
          {tradeRoutes.map(({ title, href, photo }) => (
            <a className="company-trade" key={href} href={sitePath(href)}>
              <Image src={sitePath(photo.src)} alt="" fill sizes="(max-width: 760px) 100vw, 48vw" />
              <span>{title} <span aria-hidden="true">↗</span></span>
            </a>
          ))}
        </div>
        <div className="company-values">
          <h3>Beauty, Value and Legacy</h3>
          <p>Beauty begins with the stones and the people who work with them. Value comes from clear specifications, transparent documentation and fair commercial terms. Legacy means building business relationships that can endure.</p>
        </div>
        <div className="platform-grid">
          <article className="platform-panel"><h3>Proposed mission</h3><p>Connect buyers, suppliers and partners to gemstone and precious resource opportunities through clear communication and responsible sourcing.</p></article>
          <article className="platform-panel"><h3>Proposed vision</h3><p>Build lasting international trading relationships around African gemstones and responsibly sourced precious resources.</p></article>
        </div>
      </section>

      <section className="company-media" aria-labelledby="company-media-heading">
        <div className="shell company-section">
          <h2 id="company-media-heading">Our business in pictures</h2>
          <div className="company-media-grid">
            <Slideshow />
            <IntroVideos />
          </div>
        </div>
      </section>

      <section className="company-contact" aria-labelledby="about-partners">
        <div className="shell company-contact-grid">
          <h2 id="about-partners">Work with us</h2>
          <div className="company-contact-actions">
            <a className="company-action" href={sitePath("/partnerships/#partnership")}>Discuss a partnership <span aria-hidden="true">↗</span></a>
            <a className="company-contact-link" href={sitePath("/investor-centre/")}>Investor Centre <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
    </main>
  );
}
