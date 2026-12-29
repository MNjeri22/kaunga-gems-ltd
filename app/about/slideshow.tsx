"use client";

import { sitePath } from "../site-path";
import Image from "next/image";
import { fieldPhotos, FieldPhotoCaption } from "../field-photos";
import { useState } from "react";

const slides = [fieldPhotos.gems, fieldPhotos.gold, fieldPhotos.equipment];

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
        <FieldPhotoCaption photo={slide} />
      </figure>
      <div className="about-slide-controls">
        <span aria-live="polite">{index + 1} of {slides.length}</span>
        <button type="button" onClick={() => move(-1)}>Previous</button>
        <button type="button" onClick={() => move(1)}>Next</button>
      </div>
    </section>
  );
}
