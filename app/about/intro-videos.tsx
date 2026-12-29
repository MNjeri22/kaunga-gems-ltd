import { sitePath } from "../site-path";
import { fieldPhotos, FieldPhotoCaption } from "../field-photos";

const videos = [
  {
    title: "Meet Kaunga & Son Gems Limited",
    source: "/about-company-introduction.mp4?v=2",
    poster: fieldPhotos.gems,
    transcript: [
      "Kaunga & Son Gems Limited. Gemstone trading and gold business in Kenya.",
      "Gemstone trading. Tell us what you are looking for, including quantity and specifications.",
      "Gold business. We welcome purchase, supply and investment inquiries.",
      "Our presence in Kenya. Kitengela, Kajiado, and Voi, Taita Taveta.",
    ],
  },
  {
    title: "Working with us",
    source: "/about-working-with-us.mp4?v=2",
    poster: fieldPhotos.gold,
    transcript: [
      "Working with us. A guide for buyers, suppliers and commercial partners.",
      "Buying. Share the material, specifications and quantity you need.",
      "Supplying gold. Introduce your business and tell us about your available supply.",
      "Proposing a partnership. Tell us what you have in mind and how we can reach you.",
    ],
  },
] as const;

export default function IntroVideos() {
  return (
    <div className="about-videos">
      {videos.map((video) => (
        <article key={video.source}>
          <h3>{video.title}</h3>
          <figure>
            <video controls playsInline preload="none" poster={sitePath(video.poster.src)} aria-label={video.title}>
              <source src={sitePath(video.source)} type="video/mp4" />
              <a href={sitePath(video.source)}>Download the video</a>
            </video>
            <FieldPhotoCaption photo={video.poster} />
          </figure>
          <details>
            <summary>Read video transcript</summary>
            {video.transcript.map((line) => <p key={line}>{line}</p>)}
          </details>
        </article>
      ))}
    </div>
  );
}
