export const fieldPhotos = {
  gold: {
    src: "/gold-mine-worker.webp?v=2",
    alt: "Illustration of a miner operating an underground rock drill",
    caption: "Underground gold mining",
  },
  gems: {
    src: "/tanzanite-mine-team.webp?v=2",
    alt: "Illustration of two workers examining rough gemstones at a sorting table",
    caption: "Rough gemstone sorting",
  },
  equipment: {
    src: "/mining-excavator.webp?v=2",
    alt: "Illustration of a tracked excavator working in an open pit",
    caption: "Excavation equipment",
  },
} as const;

export type FieldPhoto = (typeof fieldPhotos)[keyof typeof fieldPhotos];

export function FieldPhotoCaption({ photo }: { photo: FieldPhoto }) {
  return (
    <figcaption className="field-photo-credit">
      {photo.caption} · Illustrative scene
    </figcaption>
  );
}
