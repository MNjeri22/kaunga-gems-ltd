export const fieldPhotos = {
  gold: {
    src: "/gold-mine-worker.webp?v=2",
    alt: "Illustration of a miner operating an underground rock drill",
  },
  gems: {
    src: "/tanzanite-mine-team.webp?v=2",
    alt: "Illustration of two workers examining rough gemstones at a sorting table",
  },
  equipment: {
    src: "/mining-excavator.webp?v=2",
    alt: "Illustration of a tracked excavator working in an open pit",
  },
} as const;

export type FieldPhoto = (typeof fieldPhotos)[keyof typeof fieldPhotos];
