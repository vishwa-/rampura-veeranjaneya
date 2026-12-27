/**
 * The 27 nakshatra pillars: single source for the /nakshatra pillar finder.
 *
 * x / y are positions on the architect's floor plan (origin top-left, about
 * 12.2 units per foot). Number 2 (Bharani) stands outside the mandapam, in
 * front of the steps between Magha (10) and Mula (19). Pillars 6, 7, 15 and 16
 * stand inside the glass of the Hayagreeva Swami shrine.
 *
 * Adding a missing photo: save it as
 *   public/assets/nakshatra/pillars/NN-slug.jpg
 * and remove `noPhoto` from that entry.
 */
export type PillarPlace =
  | "outside" | "shrine" | "entrance" | "sanctumSteps"
  | "shrineFront" | "back" | "side" | "hall";

export interface NakshatraPillar {
  n: number;
  slug: string;
  en: string;
  kn: string;
  symbolEn?: string;
  symbolKn?: string;
  x: number;
  y: number;
  place: PillarPlace;
  noPhoto?: boolean;
}

export const NAKSHATRA_PILLARS: NakshatraPillar[] = [
  { n: 1, slug: "ashwini", en: "Ashwini", kn: "ಅಶ್ವಿನಿ", symbolEn: "Horse's head", symbolKn: "ಕುದುರೆಯ ತಲೆ", x: 1007, y: 94, place: "hall" },
  // Symbol left out until the temple decides how it should be shown.
  { n: 2, slug: "bharani", en: "Bharani", kn: "ಭರಣಿ", x: 1130, y: 259, place: "outside", noPhoto: true },
  { n: 3, slug: "krittika", en: "Krittika", kn: "ಕೃತ್ತಿಕಾ", symbolEn: "Knife", symbolKn: "ಚಾಕು", x: 480, y: 778, place: "side" },
  { n: 4, slug: "rohini", en: "Rohini", kn: "ರೋಹಿಣಿ", symbolEn: "Temple", symbolKn: "ದೇವಾಲಯ", x: 234, y: 690, place: "back" },
  { n: 5, slug: "mrigashira", en: "Mrigashira", kn: "ಮೃಗಶಿರ", symbolEn: "Deer's head", symbolKn: "ಜಿಂಕೆಯ ತಲೆ", x: 234, y: 181, place: "back" },
  { n: 6, slug: "ardra", en: "Ardra", kn: "ಆರ್ದ್ರಾ", symbolEn: "Human head", symbolKn: "ಮಾನವ ತಲೆ", x: 322, y: 338, place: "shrine" },
  { n: 7, slug: "punarvasu", en: "Punarvasu", kn: "ಪುನರ್ವಸು", symbolEn: "Bow", symbolKn: "ಬಿಲ್ಲು", x: 322, y: 181, place: "shrine" },
  { n: 8, slug: "pushya", en: "Pushya", kn: "ಪುಷ್ಯ", symbolEn: "Lotus", symbolKn: "ಕಮಲ", x: 831, y: 94, place: "hall" },
  { n: 9, slug: "ashlesha", en: "Ashlesha", kn: "ಆಶ್ಲೇಷಾ", symbolEn: "Snake", symbolKn: "ಸರ್ಪ", x: 1007, y: 778, place: "hall" },
  { n: 10, slug: "magha", en: "Magha", kn: "ಮಘಾ", symbolEn: "Royal throne", symbolKn: "ಸಿಂಹಾಸನ", x: 1007, y: 181, place: "entrance" },
  { n: 11, slug: "purva-phalguni", en: "Purva Phalguni", kn: "ಪೂರ್ವ ಫಲ್ಗುಣಿ", symbolEn: "Front legs of a bed", symbolKn: "ಮಂಚದ ಮುಂಗಾಲುಗಳು", x: 1007, y: 533, place: "sanctumSteps" },
  { n: 12, slug: "uttara-phalguni", en: "Uttara Phalguni", kn: "ಉತ್ತರ ಫಲ್ಗುಣಿ", symbolEn: "Four legs of a bed", symbolKn: "ಮಂಚದ ನಾಲ್ಕು ಕಾಲುಗಳು", x: 322, y: 778, place: "side" },
  { n: 13, slug: "hasta", en: "Hasta", kn: "ಹಸ್ತ", symbolEn: "Hand", symbolKn: "ಕೈ", x: 234, y: 533, place: "back" },
  { n: 14, slug: "chitra", en: "Chitra", kn: "ಚಿತ್ರಾ", symbolEn: "Jewel", symbolKn: "ಆಭರಣ", x: 234, y: 94, place: "back" },
  { n: 15, slug: "swati", en: "Swati", kn: "ಸ್ವಾತಿ", symbolEn: "Shoot of a plant", symbolKn: "ಸಸ್ಯದ ಚಿಗುರು", x: 480, y: 338, place: "shrine" },
  { n: 16, slug: "vishakha", en: "Vishakha", kn: "ವಿಶಾಖಾ", symbolEn: "Potter's wheel", symbolKn: "ಕುಂಬಾರನ ಚಕ್ರ", x: 480, y: 181, place: "shrine" },
  { n: 17, slug: "anuradha", en: "Anuradha", kn: "ಅನುರಾಧಾ", symbolEn: "Lotus", symbolKn: "ಕಮಲ", x: 655, y: 94, place: "hall" },
  { n: 18, slug: "jyeshtha", en: "Jyeshtha", kn: "ಜ್ಯೇಷ್ಠಾ", symbolEn: "Umbrella", symbolKn: "ಛತ್ರಿ", x: 831, y: 778, place: "hall" },
  { n: 19, slug: "mula", en: "Mula", kn: "ಮೂಲಾ", symbolEn: "Elephant goad", symbolKn: "ಅಂಕುಶ", x: 1007, y: 338, place: "entrance", noPhoto: true },
  { n: 20, slug: "purva-ashadha", en: "Purva Ashadha", kn: "ಪೂರ್ವಾಷಾಢಾ", symbolEn: "Traditional fan", symbolKn: "ಬೀಸಣಿಗೆ", x: 1007, y: 690, place: "sanctumSteps" },
  { n: 21, slug: "uttara-ashadha", en: "Uttara Ashadha", kn: "ಉತ್ತರಾಷಾಢಾ", symbolEn: "Elephant tusk", symbolKn: "ಆನೆಯ ದಂತ", x: 234, y: 778, place: "back" },
  { n: 22, slug: "shravana", en: "Shravana", kn: "ಶ್ರವಣ", symbolEn: "Ear", symbolKn: "ಕಿವಿ", x: 234, y: 338, place: "back" },
  { n: 23, slug: "dhanishta", en: "Dhanishta", kn: "ಧನಿಷ್ಠಾ", symbolEn: "Drum", symbolKn: "ಡೋಲು", x: 322, y: 94, place: "hall" },
  { n: 24, slug: "shatabhisha", en: "Shatabhisha", kn: "ಶತಭಿಷಾ", symbolEn: "Empty circle", symbolKn: "ಖಾಲಿ ವೃತ್ತ", x: 655, y: 338, place: "shrineFront" },
  { n: 25, slug: "purva-bhadrapada", en: "Purva Bhadrapada", kn: "ಪೂರ್ವ ಭಾದ್ರಪದ", symbolEn: "Swords", symbolKn: "ಖಡ್ಗಗಳು", x: 655, y: 181, place: "shrineFront" },
  { n: 26, slug: "uttara-bhadrapada", en: "Uttara Bhadrapada", kn: "ಉತ್ತರ ಭಾದ್ರಪದ", symbolEn: "Snake in water", symbolKn: "ನೀರಿನಲ್ಲಿರುವ ಸರ್ಪ", x: 480, y: 94, place: "hall" },
  { n: 27, slug: "revati", en: "Revati", kn: "ರೇವತಿ", symbolEn: "Fish", symbolKn: "ಮೀನು", x: 655, y: 778, place: "hall" },
];

export const PLACE_TEXT: Record<PillarPlace, [string, string]> = {
  outside: ["Outside the mandapam, on its own, in front of the entrance steps.", "ಮಂಟಪದ ಹೊರಗೆ, ಪ್ರವೇಶದ ಮೆಟ್ಟಿಲುಗಳ ಮುಂದೆ ಪ್ರತ್ಯೇಕವಾಗಿ ನಿಂತಿದೆ."],
  shrine: ["Inside the glass of the Sri Hayagreeva Swami shrine. View it from outside the glass.", "ಶ್ರೀ ಹಯಗ್ರೀವ ಸ್ವಾಮಿ ಸನ್ನಿಧಿಯ ಗಾಜಿನ ಒಳಗೆ. ಗಾಜಿನ ಹೊರಗಿನಿಂದ ದರ್ಶನ ಮಾಡಿ."],
  entrance: ["Right beside the entrance steps.", "ಪ್ರವೇಶದ ಮೆಟ್ಟಿಲುಗಳ ಪಕ್ಕದಲ್ಲೇ."],
  sanctumSteps: ["Beside the steps that face Kubera Anjaneya, near the Dhwajastambha.", "ಕುಬೇರ ಆಂಜನೇಯ ಗರ್ಭಗುಡಿಯ ಎದುರಿನ ಮೆಟ್ಟಿಲುಗಳ ಪಕ್ಕ, ಧ್ವಜಸ್ತಂಭದ ಹತ್ತಿರ."],
  shrineFront: ["In front of the Sri Hayagreeva Swami shrine.", "ಶ್ರೀ ಹಯಗ್ರೀವ ಸ್ವಾಮಿ ಸನ್ನಿಧಿಯ ಮುಂಭಾಗದಲ್ಲಿ."],
  back: ["Along the back edge of the mandapam, behind the shrines.", "ಮಂಟಪದ ಹಿಂಭಾಗದಲ್ಲಿ, ಸನ್ನಿಧಿಗಳ ಹಿಂದೆ."],
  side: ["Along the outer side of the Kubera Anjaneya sanctum.", "ಕುಬೇರ ಆಂಜನೇಯ ಗರ್ಭಗುಡಿಯ ಹೊರಬದಿಯಲ್ಲಿ."],
  hall: ["On the outer edge of the mandapam.", "ಮಂಟಪದ ಹೊರ ಅಂಚಿನಲ್ಲಿ."],
};

export type Point = [number, number];

/** Suggested walk from the entrance steps, kept clear of both shrines. */
export function routeTo(p: NakshatraPillar): Point[] {
  const end: Point = [p.x, p.y];
  const start: Point = [1070, 259];
  const hall: Point = [900, 259];
  if (p.n === 2) return []; // already outside, at the steps
  if (p.n === 10 || p.n === 19) return [start, [1030, p.y], end];
  if ([5, 7, 14, 16, 17, 23, 26].includes(p.n)) {
    return [start, hall, [700, 137], [Math.max(p.x, 270), 137], end];
  }
  if ([4, 13, 22].includes(p.n)) return [start, hall, [700, 425], [270, 425], [270, p.y], end];
  if ([6, 15].includes(p.n)) return [start, hall, [700, 425], [p.x, 425], [p.x, 372]];
  if ([3, 12, 21, 27].includes(p.n)) return [start, hall, [700, 425], [700, 748], [p.x, 748], end];
  return [start, hall, end];
}

export const photoFor = (p: NakshatraPillar): string | null =>
  p.noPhoto ? null : `/assets/nakshatra/pillars/${String(p.n).padStart(2, "0")}-${p.slug}.jpg`;
