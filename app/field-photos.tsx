export const fieldPhotos = {
  gold: {
    src: "/gold-mine-worker.webp",
    alt: "An underground drilling operator wearing a hard hat at a gold mine in Tanzania",
    caption: "Underground gold mining in Tanzania",
    author: "Deo photographer",
    source: "https://commons.wikimedia.org/wiki/File:Machine_operator.jpg",
  },
  gems: {
    src: "/tanzanite-mine-team.webp",
    alt: "Miners in hard hats preparing to enter a tanzanite mine in Tanzania",
    caption: "Tanzanite miners in Tanzania",
    author: "Africraigs",
    source: "https://commons.wikimedia.org/wiki/File:Preparing_to_go_down_the_mineshaft_to_search_for_Tanzanite.jpg",
  },
  equipment: {
    src: "/mining-excavator.webp",
    alt: "An excavator at a tin mining site in Godogodo, Nigeria",
    caption: "Mining excavator in Godogodo, Nigeria",
    author: "Zbobai",
    source: "https://commons.wikimedia.org/wiki/File:Excavator_for_tin_miners.jpg",
  },
} as const;

export type FieldPhoto = (typeof fieldPhotos)[keyof typeof fieldPhotos];

export function FieldPhotoCredit({ photo }: { photo: FieldPhoto }) {
  return (
    <figcaption className="field-photo-credit">
      {photo.caption} · <a href={photo.source}>{photo.author}</a> ·{" "}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · resized and cropped for display
    </figcaption>
  );
}
