/* Shared bilingual helpers for all Kisan Care pages. */

export type Lang = "en" | "hi";
export type LocalizedText = { en: string; hi: string };

export const L = (en: string, hi: string): LocalizedText => ({ en, hi });
export const tr = (text: LocalizedText, lang: Lang): string => text[lang];

/** Hour labels used in forecasts and advisory windows. */
export function localizeHour(time: string, lang: Lang): string {
  if (lang === "en") return time;
  if (time === "Now") return "अभी";
  const m = /^(\d{1,2}) (AM|PM)$/.exec(time);
  if (!m) return time;
  const h = Number(m[1]);
  if (m[2] === "AM") {
    if (h === 12) return "12 बजे आधी रात";
    if (h < 5) return `${h} बजे रात`;
    return `${h} बजे सुबह`;
  }
  if (h === 12) return "12 बजे दोपहर";
  if (h <= 5) return `${h} बजे दोपहर`;
  if (h <= 7) return `${h} बजे शाम`;
  return `${h} बजे रात`;
}
