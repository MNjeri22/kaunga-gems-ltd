const maps = [
  {
    country: "Tanzania",
    authority: "Mining Commission",
    detail: "Open the public mining cadastre map to review mineral rights and their boundaries.",
    href: "https://portal.madini.go.tz/page/PublicMap",
    action: "Open Tanzania cadastre map",
  },
  {
    country: "South Sudan",
    authority: "Ministry of Mining",
    detail: "The former public cadastre portal was retired. Use the Ministry’s geological maps for regional context and contact the Ministry to confirm licence information.",
    href: "https://mom.gov.ss/maps/",
    action: "Open Ministry geological maps",
  },
  {
    country: "Democratic Republic of the Congo",
    authority: "Cadastre Minier (CAMI)",
    detail: "Browse the government’s interactive cadastre for mining titles, applications and mapped areas.",
    href: "https://drclicences.cami.cd/FR/",
    action: "Open DRC cadastre map",
  },
] as const;

export default function Cadastre() {
  return (
    <section className="resource-subsection" id="cadastre-maps" aria-labelledby="cadastre-heading">
      <h2 id="cadastre-heading">Mining cadastre maps</h2>
      <p className="resource-note">Use these references for initial site research. Confirm current boundaries, licence status and rights with the relevant authority before relying on a map for a project decision.</p>
      <div className="resource-detail-cards cadastre-grid">
        {maps.map(({ country, authority, detail, href, action }) => (
          <article key={country}>
            <p className="cadastre-authority">{authority}</p>
            <h3>{country}</h3>
            <p>{detail}</p>
            <a className="resource-text-link" href={href}>{action}</a>
          </article>
        ))}
      </div>
    </section>
  );
}
