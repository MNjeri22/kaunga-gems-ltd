import type { Metadata } from "next";
import Image from "next/image";
import { companyName, contact, locations, managingDirector } from "../company";

const title = "About Us | " + companyName;
const description = "Meet Kaunga & Son Gems Limited, a Kenyan company focused on gemstone trading, gold-related inquiries and commercial partnerships.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_KE" },
};

export default function About() {
  return (
    <main id="main" className="about-page">
      <section className="shell section about-intro" aria-labelledby="about-heading">
        <div>
          <p className="eyebrow">About us</p>
          <h1 id="about-heading">{companyName}</h1>
          <p className="intro">We are a Kenyan gemstone trading company. We also welcome inquiries about buying and supplying gold, investment proposals and commercial partnerships.</p>
          <a className="button gold-button" href="#contact">Contact our team</a>
        </div>
        <figure className="about-visual">
          <Image src="/gemstone-and-gold.webp" alt="Illustration of a faceted green gemstone and gold nuggets" width={750} height={500} sizes="(max-width: 760px) 100vw, 48vw" priority />
          <figcaption>Gemstone and gold illustration</figcaption>
        </figure>
      </section>

      <section className="company-band" aria-labelledby="activities-heading">
        <div className="shell section">
          <h2 id="activities-heading">What we do</h2>
          <div className="business-grid">
            <article className="business-card">
              <h3>Gemstone trading</h3>
              <p>Buyers can contact us to discuss the gemstones they’re looking for, including quantity and specifications.</p>
              <a className="arrow-link" href="/#gemstones">Explore gemstones <span aria-hidden="true">→</span></a>
            </article>
            <article className="business-card">
              <h3>Gold business</h3>
              <p>We welcome purchase and supply inquiries, quotation requests and proposals involving gold.</p>
              <a className="arrow-link" href="/#gold">Explore gold business <span aria-hidden="true">→</span></a>
            </article>
          </div>
        </div>
      </section>

      <section className="shell section split about-details" aria-label="Leadership and locations">
        <article>
          <h2>Leadership</h2>
          <p className="person">{managingDirector}</p>
          <p>Managing Director</p>
        </article>
        <article>
          <h2>Our presence in Kenya</h2>
          <ul className="about-locations">
            {locations.map(({ town, county }) => <li key={town}><strong>{town}</strong><span>{county}, Kenya</span></li>)}
          </ul>
        </article>
      </section>

      <section className="partnership-band" aria-labelledby="about-partners">
        <div className="shell section split">
          <div>
            <h2 id="about-partners">Work with us</h2>
            <p>Tell us what you’re looking for, what you can supply or what kind of partnership you’d like to discuss.</p>
          </div>
          <div className="about-partner-actions">
            <a className="button gold-button" href={contact("Commercial partnership inquiry")}>Discuss a partnership</a>
            <a className="arrow-link" href="/#investors">Explore investor relations <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>
    </main>
  );
}
