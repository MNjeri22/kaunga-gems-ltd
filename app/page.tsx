import { sitePath } from "./site-path";
import Image from "next/image";
import { contact, locations, managingDirector } from "./company";

export default function Home() {
  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-inner">
            <p className="eyebrow">Gemstone &amp; gold business in Kenya</p>
            <h1 id="hero-title">Connecting Opportunities in Gold and Gemstones.</h1>
            <p>Kaunga &amp; Son Gems Limited brings together gemstone trading, gold-related business opportunities and professional commercial partnerships.</p>
            <div className="hero-actions">
              <a className="button gold-button" href="#gemstones">Explore Our Gemstones</a>
              <a className="button gold-button" href="#gold">Explore Our Gold Business</a>
            </div>
            <div className="hero-links">
              <a href="#partnerships">Partner with us</a>
              <a href="#contact">Contact our team</a>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <Image src={sitePath("/gemstone-and-gold.webp")} alt="Illustration of a faceted green gemstone beside gold nuggets" fill sizes="(max-width: 760px) 100vw, 50vw" priority />
        </div>
      </section>

      <section className="shell section" id="about" aria-labelledby="about-title">
        <h2 id="about-title">Gemstone trading and gold business</h2>
        <p className="intro">Commercial inquiries for buyers, suppliers, investors and strategic partners in Kenya and internationally.</p>
        <a className="arrow-link" href={sitePath("/about/")}>About our company <span aria-hidden="true">→</span></a>

        <div className="business-grid">
          <article id="gemstones" className="business-card">
            <h3>Gemstones</h3>
            <p>Tell us which gemstones you’re looking for, along with your quantity and specifications.</p>
            <a className="arrow-link" href={contact("Gemstone inquiry")}>Discuss gemstone requirements <span aria-hidden="true">↗</span></a>
          </article>
          <article id="gold" className="business-card">
            <h3>Gold business</h3>
            <p>Discuss gold purchasing, sourcing or commercial opportunities with our team.</p>
            <a className="arrow-link" href="#gold-inquiries">Explore gold inquiries <span aria-hidden="true">↓</span></a>
          </article>
        </div>

        <div className="gold-inquiries" id="gold-inquiries" aria-label="Gold inquiry options">
          <article>
            <h4>Gold buyers</h4>
            <p>Share your specifications and desired quantity.</p>
            <a className="arrow-link" href={contact("Gold buyer quotation request")}>Request a quotation <span aria-hidden="true">↗</span></a>
          </article>
          <article>
            <h4>Gold suppliers</h4>
            <p>Tell us what you supply, your location and availability.</p>
            <a className="arrow-link" href={contact("Gold supplier inquiry")}>Register supply interest <span aria-hidden="true">↗</span></a>
          </article>
          <article>
            <h4>Gold investors</h4>
            <p>Share a proposal or ask about company documents.</p>
            <a className="arrow-link" href={contact("Gold investor inquiry")}>Contact investor relations <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </section>

      <section className="partnership-band" aria-labelledby="partner-title">
        <div className="shell section split">
          <article id="investors">
            <p className="eyebrow">Investor relations</p>
            <h2 id="partner-title">Investment and partnerships</h2>
            <p>Start a conversation about a proposal involving gemstones, gold or a broader commercial partnership.</p>
            <a className="button gold-button" href={contact("Investor relations and company documents")}>Contact investor relations</a>
          </article>
          <article id="partnerships">
            <h3>Work with our team</h3>
            <p>Introduce your organization, tell us about the opportunity you’re exploring and share how you’d like us to follow up.</p>
            <a className="arrow-link" href={contact("Strategic partnership inquiry")}>Propose a partnership <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </section>

      <section className="shell section" id="media" aria-labelledby="media-title">
        <h2 id="media-title">Gemstones &amp; gold in focus</h2>
        <div className="business-grid media-grid">
          <figure>
            <Image src={sitePath("/gemstone.webp")} width={530} height={410} sizes="(max-width: 760px) 100vw, 50vw" alt="Illustration of a faceted green gemstone" />
            <figcaption>Gemstone illustration</figcaption>
          </figure>
          <figure>
            <Image src={sitePath("/gold.webp")} width={530} height={410} sizes="(max-width: 760px) 100vw, 50vw" alt="Illustration of gold nuggets" />
            <figcaption>Gold illustration</figcaption>
          </figure>
        </div>
      </section>

      <section className="company-band">
        <div className="shell section split">
          <article id="team">
            <h2>Our leadership</h2>
            <p className="person">{managingDirector}</p>
            <p>Managing Director</p>
          </article>
          <article id="locations">
            <h2>Our locations</h2>
            <ul className="location-list">
              {locations.map(({ town, county }) => <li key={town}>{town}, {county}, Kenya</li>)}
            </ul>
          </article>
        </div>
      </section>
    </main>
  );
}
