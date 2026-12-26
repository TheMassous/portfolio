/** The sections under the desk, in order. Their names are in `after` in the content. */
export const sections = ["experience", "skills", "background", "contact"] as const;
export type SectionId = (typeof sections)[number];

/** Scrolls there and moves the focus along, without adding a step to the browser history. */
export function goToSection(id: SectionId) {
  const section = document.getElementById(id);
  if (!section) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  section.focus({ preventScroll: true });
}
