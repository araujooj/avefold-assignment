// The browser keeps every visit. All surfaces read the same bottom-to-front order.
export function memorySnapshot(visits: readonly string[]) {
  const deck = new Set<string>();
  for (const id of visits) {
    deck.delete(id);
    deck.add(id);
  }
  const ids: readonly string[] = [...deck];
  return {
    ids,
    current: ids[ids.length - 1],
    count: String(deck.size).padStart(2, '0'),
    marks: ids.slice(-5),
    depth: Math.min(deck.size - 1, 6),
    canGoBack: visits.length > 1,
  } as const;
}

export type MemorySnapshot = ReturnType<typeof memorySnapshot>;
let route: string[] = [];
let snapshot: MemorySnapshot;
const listeners = new Set<() => void>();

export function getMemories() {
  return snapshot;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publish(visits: string[]) {
  route = visits;
  snapshot = memorySnapshot(route);
  for (const listener of listeners) listener();
}

export function restoreMemories(current: string, isMemory: (id: string) => boolean) {
  const saved: unknown = history.state?.route;
  const visits: string[] =
    Array.isArray(saved) &&
    saved.at(-1) === current &&
    saved.every((id) => typeof id === 'string' && isMemory(id))
      ? saved
      : [current];
  const forward = visits.length > route.length;
  // Older entries also stored a separate deck. Only the visit log is needed.
  history.replaceState({ route: visits }, '');
  publish(visits);
  return forward;
}

export function visitMemory(id: string, url: string) {
  if (id === snapshot.current) return false;
  const visits = [...route, id];
  history.pushState({ route: visits }, '', url);
  publish(visits);
  return true;
}

export function retrace(id: string) {
  // A trail row may be several browser entries away, even if it is adjacent.
  const step = route.lastIndexOf(id);
  if (step >= 0 && step < route.length - 1) history.go(step + 1 - route.length);
}

export function returnToStart() {
  if (route[0] !== 'index') return false;
  if (route.length > 1) history.go(1 - route.length);
  return true;
}
