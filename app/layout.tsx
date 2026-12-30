import { sitePath } from "./site-path";
import type { Metadata } from "next";
import Image from "next/image";
import { companyName } from "./company";
import Footer from "./footer";
import Navigation from "./navigation";
import { organizationData, pageMetadata } from "./seo";
import "./styles.css";
import "./platform.css";

const description = "Explore gold opportunities, global gemstone sourcing and strategic partnerships with Kaunga & Son Gems Limited in Kenya.";

export const metadata: Metadata = pageMetadata("/", "Precious Resources. Global Opportunities.", description);

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData).replace(/</g, "\\u003c") }} />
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
