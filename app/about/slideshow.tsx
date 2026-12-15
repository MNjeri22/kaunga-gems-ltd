"use client";

import { sitePath } from "../site-path";
import Image from "next/image";
import { useState } from "react";

const slides = [
  { src: "/gemstone-and-gold.webp", alt: "Green gemstone and gold nuggets side by side", label: "Gemstones and gold" },
  { src: "/gemstone.webp", alt: "Close-up of a faceted green gemstone", label: "Gemstone detail" },
  { src: "/gold.webp", alt: "Close-up of textured gold nuggets", label: "Gold detail" },
] as const;

export default function Slideshow() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  function move(step: number) {
    setIndex((current) => (current + step + slides.length) % slides.length);
  }

  return (
    <section className="about-slideshow" aria-labelledby="about-slideshow-heading">
      <h3 id="about-slideshow-heading">Gemstones and gold in pictures</h3>
      <figure>
        <div className="about-slide-image">
          <Image src={sitePath(slide.src)} alt={slide.alt} fill sizes="(max-width: 760px) 100vw, 48vw" />
        </div>
        <figcaption aria-live="polite">{slide.label} · Illustrative image · {index + 1} of {slides.length}</figcaption>
      </figure>
      <div className="about-slide-controls">
        <button type="button" onClick={() => move(-1)}>Previous</button>
        <button type="button" onClick={() => move(1)}>Next</button>
      </div>
    </section>
  );
}
