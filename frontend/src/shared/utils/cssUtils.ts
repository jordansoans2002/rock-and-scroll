export const getCssVariable = (
  name: string,
  element: HTMLElement = document.documentElement,
  fallback = 0
): number => {
  const raw = getComputedStyle(element).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const parsed = parseFloat(raw.replace("px", ""));
  return Number.isFinite(parsed) ? parsed : fallback;
};