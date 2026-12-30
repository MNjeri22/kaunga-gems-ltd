"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { fieldPhotos } from "../field-photos";
import { sitePath } from "../site-path";
import "./about.css";

const slides = [
  { src: "/rough-garnet-sorting.webp", title: "Gemstone sorting", alt: "Illustration of rough garnets being sorted by hand" },
  { src: "/specimen-tsavorite.webp", title: "Tsavorite", alt: "Rough green tsavorite garnets in host rock" },
  { src: "/specimen-emerald.webp", title: "Emerald", alt: "Rough emerald crystals in host rock" },
  { src: "/specimen-ruby.webp", title: "Ruby", alt: "Rough ruby crystals in host rock" },
  { ...fieldPhotos.gold, title: "Underground mining" },
  { src: "/editorial-gold.webp", title: "Mineral sample", alt: "Gloved hands holding a mineral sample" },
  { ...fieldPhotos.equipment, title: "Excavation equipment" },
  { src: "/editorial-field.webp", title: "Mine landscape", alt: "A mining landscape with terraced ground and winding tracks" },
];

export default function Slideshow() {
  const [index, setIndex] = useState(0);
  const thumbnails = useRef<(HTMLButtonElement | null)[]>([]);
  const slide = slides[index];

  function move(step: number) {
    setIndex((current) => (current + step + slides.length) % slides.length);
  }

  function onThumbnailKeyDown(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const positions: Record<string, number | undefined> = {
      ArrowLeft: (current - 1 + slides.length) % slides.length,
      ArrowRight: (current + 1) % slides.length,
      Home: 0,
      End: slides.length - 1,
    };
    const next = positions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    thumbnails.current[next]?.focus();
  }

  return (
    <section className="company-gallery" aria-labelledby="about-slideshow-heading">
      <h3 id="about-slideshow-heading">Photo gallery</h3>
      <div className="company-gallery-image" id="company-gallery-image">
        <Image key={slide.src} src={sitePath(slide.src)} alt={slide.alt} fill sizes="(max-width: 760px) 100vw, 58vw" />
        <button type="button" className="company-gallery-back" onClick={() => move(-1)} aria-label="Previous image">
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" className="company-gallery-next" onClick={() => move(1)} aria-label="Next image">
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="company-gallery-thumbnails" role="group" aria-label="Choose a gallery image">
        {slides.map((item, position) => (
          <button key={item.src} type="button"
            ref={(node) => { thumbnails.current[position] = node; }}
            aria-controls="company-gallery-image"
            aria-label={"Show " + item.title.toLowerCase()}
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            onKeyDown={(event) => onThumbnailKeyDown(event, position)}>
            <Image src={sitePath("/gallery-thumb-" + item.src.slice(1))} alt="" fill sizes="(max-width: 760px) 17vw, 8vw" />
          </button>
        ))}
      </div>
      <span className="company-visually-hidden" aria-live="polite" aria-atomic="true">{slide.title}, image {index + 1} of {slides.length}</span>
    </section>
  );
}
