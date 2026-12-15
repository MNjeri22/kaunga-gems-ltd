export const companyName = "Kaunga & Son Gems Limited";
export const email = "kaungagemsltd@gmail.com";
export const managingDirector = "Daniel Kaunga";

export const phoneNumbers = [
  ["+254 707 117 466", "+254707117466"],
  ["+254 726 892 581", "+254726892581"],
  ["+255 795 338 721", "+255795338721"],
] as const;

export const locations = [
  { town: "Kitengela", county: "Kajiado" },
  { town: "Voi", county: "Taita Taveta" },
] as const;

export function contact(subject: string) {
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject);
}
