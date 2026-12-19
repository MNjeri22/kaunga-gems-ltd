import type { Metadata } from "next";
import { companyName } from "../company";
import { sitePath } from "../site-path";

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
          <p>Approved investors can sign in with the Google account invited by Kaunga &amp; Son Gems Limited.</p>
        </div>
      </header>

      <section className="shell section resource-section investor-portal-grid" aria-label="Investor access options">
        <article className="investor-access-card">
          <h2>Document room</h2>
          <p>Use the email address that received your invitation. If Google shows a different account, switch to the invited account.</p>
          <a className="resource-button" href={documentRoomUrl} target="_blank" rel="noopener noreferrer">
            Sign In to Google Drive
          </a>
        </article>

        <article className="investor-access-card">
          <h2>Request access</h2>
          <p>Tell us which materials you need and include the Google account email address you want us to approve.</p>
          <a className="resource-text-link" href={sitePath("/contact/#documents")}>Request Investor Access</a>
        </article>
      </section>
    </main>
  );
}
