// Set insertion order runs from the bottom sheet to the front.
function promote(deck: Set<string>, id: string) {
  deck.delete(id);
  deck.add(id);
}

export function restoreMemories(current: string, isMemory: (id: string) => boolean) {
  const saved: unknown = history.state?.route;
  const route: string[] =
    Array.isArray(saved) &&
    saved.at(-1) === current &&
    saved.every((id) => typeof id === 'string' && isMemory(id))
      ? [...saved]
      : [current];
  const deck = new Set<string>();
  // Replay old history entries too, including ones saved with duplicate sheets.
  for (const id of route) promote(deck, id);
  history.replaceState({ route, deck: [...deck] }, '');
  return { route, deck };
}

export function visitMemory(route: string[], deck: Set<string>, id: string, url: string) {
  promote(deck, id);
  route.push(id);
  history.pushState({ route, deck: [...deck] }, '', url);
}
