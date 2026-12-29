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
  ["Marketplace", "/suppliers-buyers/"],
  ["Partnerships", "/partnerships/"],
  ["Media Centre", "/media/"],
  ["Investor Centre", "/investor-centre/"],
  ["Contact Us", "/contact/"],
] as const;
