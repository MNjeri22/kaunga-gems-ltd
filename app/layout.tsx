import { sitePath } from "./site-path";
import type { Metadata } from "next";
import Image from "next/image";
import { companyName, email, phoneNumbers } from "./company";
import Navigation from "./navigation";
import "./styles.css";

const title = companyName + " | Gemstones and Gold";
const description = "Explore gemstone trading, gold business and commercial partnerships with Kaunga & Son Gems Limited in Kenya.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_KE" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="shell header-inner">
            <a href={sitePath("/")} aria-label={companyName + " home"}>
              <Image src={sitePath("/kaunga-wordmark.webp")} alt={companyName} width={126} height={88} priority />
            </a>
            <Navigation />
          </div>
        </header>

        {children}

        <footer id="contact">
          <div className="shell section split">
            <div>
              <h2>Contact our team</h2>
              <p>{companyName}</p>
              <a href={"mailto:" + email}>{email}</a>
            </div>
            <ul className="contact-list" aria-label="Company telephone numbers">
              {phoneNumbers.map(([label, value]) => <li key={value}><a href={"tel:" + value}>{label}</a></li>)}
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
