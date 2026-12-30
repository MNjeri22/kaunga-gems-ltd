import type { Metadata } from "next";
import { companyName } from "../company";
import { sitePath } from "../site-path";
import { InvestorAccount } from "../admin-console";

export const metadata: Metadata = {
  title: "Private Investor Portal | " + companyName,
  description: "Sign in to view restricted Kaunga & Son Gems Limited investor materials.",
  robots: { index: false, follow: true },
};

const documentRoomUrl = "https://drive.google.com/drive/folders/1sRFId2ZHgkoO_bvRRAWccxQfZ7UiFIeQ";

export default function InvestorPortal() {
  return (
    <main id="main" className="resources-site">
      <header className="resource-page-header">
        <div className="shell section investor-portal-heading">
          <p className="resource-eyebrow">Investor Centre</p>
          <h1>Private Investor Portal</h1>
          <p>Access materials shared with approved investors.</p>
        </div>
      </header>

      <section className="shell section resource-section investor-portal-grid" aria-label="Investor access options">
        <article className="investor-access-card">
          <h2>Document room</h2>
          {process.env.NEXT_PUBLIC_KAUNGA_PLATFORM === "true" && <InvestorAccount />}
          <p>For materials previously shared through Google Drive, use the Google account that received your invitation.</p>
          <a className="resource-button" href={documentRoomUrl} target="_blank" rel="noopener noreferrer">
            Sign In to Google Drive
          </a>
        </article>

        <article className="investor-access-card">
          <h2>Request access</h2>
          <p>Include the materials you need and the Google email address you want to use.</p>
          <a className="resource-text-link" href={sitePath("/contact/#documents")}>Request Investor Access</a>
        </article>
      </section>
    </main>
  );
}
