import type { Metadata } from "next";
import "./styles.css";

const title = "Kaunga & Son Gems Limited | Gemstones and Gold";
const description = "Explore gemstone trading, gold business and commercial partnerships with Kaunga & Son Gems Limited in Kenya.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_KE" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
