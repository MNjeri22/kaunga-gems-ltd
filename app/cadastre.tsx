const maps = [
  {
    country: "Tanzania",
    authority: "Mining Commission",
    description: "Mineral rights and boundaries",
    href: "https://portal.madini.go.tz/page/PublicMap",
  },
  {
    country: "South Sudan",
    authority: "Ministry of Mining",
    description: "Geological maps. Confirm licence details with the Ministry.",
    href: "https://mom.gov.ss/maps/",
  },
  {
    country: "Democratic Republic of the Congo",
    authority: "Cadastre Minier (CAMI)",
    description: "Mining titles and applications",
    href: "https://drclicences.cami.cd/FR/",
  },
] as const;

export default function Cadastre() {
  return (
    <section className="commercial-maps" id="cadastre-maps" aria-labelledby="cadastre-heading">
      <h2 className="commercial-section-title" id="cadastre-heading">Mining cadastre maps</h2>
      <ul className="commercial-map-grid">
        {maps.map(({ country, authority, description, href }) => (
          <li key={country}>
            <a href={href}>
              <span className="commercial-map-authority">{authority}</span>
              <strong>{country} <span aria-hidden="true">↗</span></strong>
              <span>{description}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="commercial-note">Confirm current licence status and boundaries with the relevant authority.</p>
    </section>
  );
}
