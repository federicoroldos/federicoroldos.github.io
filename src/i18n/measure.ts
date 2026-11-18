/**
 * Advance widths (in em) of display strings set in Anybody 900, uppercase, letter-spacing -0.01em,
 * measured in a browser at the given width axis value. Used to size titles so they fill their
 * container on one line without overflowing: font-size = container width / em width.
 * Re-measure if a title's copy changes (see README).
 */
const at150: Record<string, number> = {
  Work: 4.749,
  Trabajo: 7.662,
  'What I do': 8.211,
  'Qué hago': 8.062,
  Projects: 8.369,
  Proyectos: 9.455,
  About: 5.569,
  'Sobre mí': 7.609,
  CV: 2.11,
  "Let's talk": 8.53,
  Hablemos: 8.754,
  Tandem: 6.728,
};

export function titleEm(text: string): number {
  const v = at150[text];
  if (!v) throw new Error(`No measured width for title "${text}". Measure it and add it to src/i18n/measure.ts.`);
  return v;
}

/** "Federico Roldós" at wdth 54 (footer). */
export const footerNameEm = 4.879;
/** Widest of the game names in the self-hosted panel (Hytale at wdth 130). */
export const gamesEm = 5.237;
