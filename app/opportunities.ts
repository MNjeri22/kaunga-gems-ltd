import { fieldPhotos } from "./field-photos";

export const pathways = [
  { label: "Gold Opportunities", href: "/gold/", photo: fieldPhotos.gold, summary: "Discuss gold supply, purchase requirements, financing or a mineral project proposal." },
  { label: "Gemstone Trading", href: "/gemstones/", photo: fieldPhotos.gems, summary: "Send a sourcing brief or introduce rough, polished or wholesale gemstones for review." },
  { label: "Strategic Partnerships", href: "/partnerships/", photo: fieldPhotos.equipment, summary: "Explore commercial relationships, project collaboration and joint venture proposals." },
] as const;

export const navigationLinks = [
  ["Home", "/"],
  ["About Us", "/about/"],
  ["Gold Opportunities", "/gold/"],
  ["Gemstones", "/gemstones/"],
  ["Investment Opportunities", "/investment-opportunities/"],
  ["Media Centre", "/media/"],
  ["Contact Us", "/contact/"],
] as const;

export const investmentLinks = [
  { label: "Investment overview", href: "/investment-opportunities/", summary: "Explore prospecting, mine development and equipment proposals." },
  { label: "Marketplace", href: "/suppliers-buyers/", summary: "Browse public listings and submit a buyer or supplier enquiry." },
  { label: "Partnerships", href: "/partnerships/", summary: "Discuss joint ventures, sourcing and site services." },
  { label: "Investor Centre", href: "/investor-centre/", summary: "Find company materials and request access to the private portal." },
  { label: "Market Intelligence", href: "/market-intelligence/", summary: "Find gold benchmarks and gemstone trade guides." },
] as const;
