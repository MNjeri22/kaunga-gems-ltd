import type { Metadata } from "next";
import { companyName, email, phoneNumbers } from "./company";

export const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://mnjeri22.github.io/kaunga-gems-ltd/");
export const urls = ["/", "/about/", "/gold/", "/gemstones/", "/investment-opportunities/", "/suppliers-buyers/", "/partnerships/", "/market-intelligence/", "/investor-centre/", "/media/", "/contact/", "/privacy/", "/terms/"];

export function absolute(path: string) {
  return new URL(path.replace(/^\//, ""), siteOrigin.href.replace(/\/?$/, "/")).href;
}

export function pageMetadata(path: string, name: string, description: string): Metadata {
  const title = name + " | " + companyName;
  return {
    title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: { title, description, url: absolute(path), type: "website", locale: "en_KE", images: [absolute("/specimen-emerald.webp")] },
    twitter: { card: "summary_large_image", title, description, images: [absolute("/specimen-emerald.webp")] },
  };
}

export const organizationData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": absolute("/#organization"), name: companyName, url: absolute("/"), logo: absolute("/kaunga-wordmark.webp"), slogan: "Gems for a Brighter Tomorrow", email, telephone: phoneNumbers[0][0], areaServed: "Kenya and international markets" },
    { "@type": "WebSite", "@id": absolute("/#website"), name: companyName, url: absolute("/"), publisher: { "@id": absolute("/#organization") }, inLanguage: "en" },
  ],
};

export function breadcrumbs(path: string, label: string) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
    { "@type": "ListItem", position: 2, name: label, item: absolute(path) },
  ] };
}
