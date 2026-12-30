"use client";

import Image from "next/image";
import { useState } from "react";
import { sitePath } from "./site-path";

const gemstones = [
  { name: "Polished gems", image: "/polished-gemstones.webp", alt: "Illustration of faceted emerald, ruby and sapphire on ivory linen" },
  { name: "Emerald", image: "/specimen-emerald.webp", alt: "Illustration of an emerald in a natural rock setting" },
  { name: "Tsavorite garnet", image: "/specimen-tsavorite.webp", alt: "Illustration of a green tsavorite garnet in a natural rock setting" },
  { name: "Ruby", image: "/specimen-ruby.webp", alt: "Illustration of a ruby in a natural rock setting" },
] as const;

export default function HomeGemstones() {
  const [current, setCurrent] = useState<(typeof gemstones)[number]>(gemstones[0]);

  return (
    <section className="shell home-gemstones" aria-labelledby="gemstone-gallery-title">
      <div className="home-gemstone-view" id="gemstone-gallery-view">
        <Image src={sitePath(current.image)} alt={current.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
      </div>
      <div className="home-gemstone-copy">
        <p className="home-company">Gemstone Trading</p>
        <h2 id="gemstone-gallery-title">Featured gemstones</h2>
        <p>Explore rough and faceted stones and tell us what you’re looking to source.</p>
        <div className="home-gemstone-options" role="group" aria-label="Choose a gemstone image">
          {gemstones.map((stone) => (
            <button key={stone.name} type="button" aria-pressed={stone === current}
              aria-controls="gemstone-gallery-view" onClick={() => setCurrent(stone)}>
              {stone.name}
            </button>
          ))}
        </div>
        <a className="home-gemstone-link" href={sitePath("/gemstones/")}>
          Explore gemstone trading <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
