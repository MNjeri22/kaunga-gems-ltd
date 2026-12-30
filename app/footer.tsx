import Image from "next/image";
import { companyName, email, locations, phoneNumbers } from "./company";
import { sitePath } from "./site-path";

const quickLinks = [
  ["About Us", "/about/"],
  ["Gemstones", "/gemstones/"],
  ["Gold", "/gold/"],
  ["Investor Centre", "/investor-centre/"],
  ["Marketplace", "/suppliers-buyers/"],
  ["Investor Portal", "/investor-portal/"],
  ["Market Intelligence", "/market-intelligence/"],
] as const;

export default function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <a className="footer-logo" href={sitePath("/")} aria-label={companyName + " home"}>
            <Image src={sitePath("/kaunga-wordmark.webp")} alt={companyName} width={142} height={100} />
          </a>

          <nav aria-labelledby="footer-links">
            <h2 id="footer-links">Explore</h2>
            <ul className="footer-list">
              {quickLinks.map(([label, href]) => (
                <li key={href}><a href={sitePath(href)}>{label}</a></li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact">Contact</h2>
            <address>
              <ul className="footer-list">
                <li><a href={"mailto:" + email}>{email}</a></li>
                {phoneNumbers.map(([label, value]) => (
                  <li key={value}><a href={"tel:" + value}>{label}</a></li>
                ))}
              </ul>
            </address>
          </section>

          <section aria-labelledby="footer-locations">
            <h2 id="footer-locations">Locations</h2>
            <address>
              <ul className="footer-list footer-locations">
                {locations.map(({ town, county }) => (
                  <li key={town}><strong>{town}</strong><span>{county}, Kenya</span></li>
                ))}
              </ul>
            </address>
          </section>
        </div>

        <div className="footer-copyright footer-end">
          <span>© {new Date().getFullYear()} {companyName}</span>
          <div>
            <a href={sitePath("/privacy/")}>Privacy</a>
            <a href={sitePath("/terms/")}>Terms</a>
            <a href="https://kaunga-gems-admin.onrender.com/admin/">Admin Login</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
