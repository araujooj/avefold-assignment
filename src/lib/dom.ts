// These controls are required in both the Astro and standalone templates.
export function $<T extends Element = HTMLElement>(
  selector: string,
  scope: ParentNode = document,
): T {
  const element = scope.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element ${selector}`);
  return element;
}
