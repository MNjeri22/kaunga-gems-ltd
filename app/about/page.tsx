import type { Metadata } from "next";
import Image from "next/image";
import { companyName, contact, locations, managingDirector } from "../company";
import { fieldPhotos } from "../field-photos";
import { sitePath } from "../site-path";
import IntroVideos from "./intro-videos";
import Slideshow from "./slideshow";
import "./about.css";

const title = "About Us | " + companyName;
const description = "Meet Kaunga & Son Gems Limited, a Kenyan company focused on gemstone trading, gold enquiries and commercial partnerships.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_KE" },
};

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
          <div>
            <h2 id="leadership-heading">Leadership and Team</h2>
            <ul className="company-locations" aria-label="Offices in Kenya">
              {locations.map(({ town, county }) => <li key={town}><strong>{town}</strong><span>{county}, Kenya</span></li>)}
            </ul>
          </div>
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
          <p>Gemstone trading is the foundation of our business. From Kitengela and Voi, we work with buyers in Kenya and abroad and welcome gold and commercial partnership enquiries.</p>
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
          <h3>How we work</h3>
          <p>We share what we can verify, explain what documents are needed and treat buyers, suppliers and partners with respect.</p>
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
            <a className="company-action" href={contact("Commercial partnership inquiry")}>Discuss a partnership <span aria-hidden="true">↗</span></a>
            <a className="company-contact-link" href={sitePath("/investor-centre/")}>Investor Centre <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
    </main>
  );
}
