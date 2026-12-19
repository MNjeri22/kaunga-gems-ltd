import { sitePath } from "./site-path";
import type { Metadata } from "next";
import Image from "next/image";
import { companyName } from "./company";
import Footer from "./footer";
import Navigation from "./navigation";
import "./styles.css";

const title = companyName + " | Precious Resources. Global Opportunities.";
const description = "Explore gold opportunities, global gemstone sourcing and strategic partnerships with Kaunga & Son Gems Limited in Kenya.";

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

        <Footer />
      </body>
    </html>
  );
}
