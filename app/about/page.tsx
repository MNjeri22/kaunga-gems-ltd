import { sitePath } from "../site-path";
import type { Metadata } from "next";
import Image from "next/image";
import { companyName, contact, locations, managingDirector } from "../company";

import { fieldPhotos } from "../field-photos";

import IntroVideos from "./intro-videos";
import Slideshow from "./slideshow";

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
          <a className="button gold-button" href="#leadership-team">Meet our leadership</a>
        </div>
        <figure className="about-visual">
          <Image src={sitePath(fieldPhotos.gems.src)} alt={fieldPhotos.gems.alt} width={750} height={500} sizes="(max-width: 760px) 100vw, 48vw" priority />
        </figure>
      </section>

      <section className="company-band" aria-labelledby="story-heading">
        <div className="shell section about-story">
          <div>
            <h2 id="story-heading">Our Story</h2>
            <p className="intro">Our story is rooted in gemstone trading in Kenya. Under the leadership of {managingDirector}, we bring that focus to conversations with buyers in Kenya and abroad. Our presence in Kitengela and Voi gives those conversations a local starting point.</p>
            <p>Today, our commercial focus also includes gold. We welcome inquiries from people looking to buy or supply gold, as well as organizations exploring investment or partnership opportunities.</p>
          </div>
          <aside aria-labelledby="milestones-heading">
            <h3 id="milestones-heading">Company milestones</h3>
            <ul className="about-milestones">
              <li><strong>Gemstone trading</strong><span>The foundation of our business.</span></li>
              <li><strong>Presence in Kitengela and Voi</strong><span>Two locations in Kenya for business inquiries.</span></li>
              <li><strong>Gold business inquiries</strong><span>Dedicated conversations for buyers, suppliers and investors.</span></li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="shell section" aria-labelledby="direction-heading">
        <h2 id="direction-heading">Mission, vision and values</h2>
        <div className="about-direction">
          <article>
            <h3>Our mission</h3>
            <p>Connect buyers, suppliers and commercial partners through clear, professional conversations about gemstones and gold.</p>
          </article>
          <article>
            <h3>Our vision</h3>
            <p>Become a trusted Kenyan trading partner for gemstone and gold businesses in Kenya and internationally.</p>
          </article>
          <article>
            <h3>Our values</h3>
            <dl>
              <div><dt>Integrity</dt><dd>Share what we can confirm and ask questions when details need verification.</dd></div>
              <div><dt>Clarity</dt><dd>Be upfront about requirements, documentation and next steps.</dd></div>
              <div><dt>Respect</dt><dd>Treat buyers, suppliers and partners professionally.</dd></div>
            </dl>
          </article>
        </div>
      </section>

      <section className="company-band" aria-labelledby="activities-heading">
        <div className="shell section">
          <h2 id="activities-heading">What we do</h2>
          <div className="business-grid">
            <article className="business-card">
              <h3>Gemstone trading</h3>
              <p>Buyers can contact us to discuss the gemstones they’re looking for, including quantity and specifications.</p>
              <a className="arrow-link" href={sitePath("/gemstones/")}>Explore gemstones <span aria-hidden="true">→</span></a>
            </article>
            <article className="business-card">
              <h3>Gold business</h3>
              <p>We welcome purchase and supply inquiries, quotation requests and proposals involving gold.</p>
              <a className="arrow-link" href={sitePath("/gold/")}>Explore gold business <span aria-hidden="true">→</span></a>
            </article>
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="introduction-heading">
        <h2 id="introduction-heading">Watch our introduction</h2>
        <p className="intro">Two short videos introduce our business and explain how to start a conversation with us.</p>
        <div className="about-media">
          <IntroVideos />
          <Slideshow />
        </div>
      </section>

      <section className="shell section split about-details" id="leadership-team" aria-labelledby="leadership-heading">
        <article>
          <h2 id="leadership-heading">Leadership and Team</h2>
          <div className="leadership-profile">
            <h3 className="person">{managingDirector}</h3>
            <p>Managing Director</p>
            <p>Daniel leads Kaunga &amp; Son Gems Limited, guiding its gemstone trading business and gold opportunities. He oversees the company’s relationships with buyers, suppliers and commercial partners.</p>
          </div>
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
            <a className="arrow-link" href={sitePath("/investor-centre/")}>Explore investor relations <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>
    </main>
  );
}
