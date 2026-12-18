import { Button } from '@base-ui/react/button';
import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getMemories, type MemorySnapshot, retrace, subscribe } from '../lib/stack/memories.ts';

type Props = { initial: MemorySnapshot; names: Record<string, string> };
const pad = (n: number) => String(n).padStart(2, '0');

export default function Trail({ initial, names }: Props) {
  const memories = useSyncExternalStore(subscribe, getMemories, () => null);
  const { ids, current, count, marks } = memories ?? initial;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [memories]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger id="trail">
        <span className="marks" aria-hidden="true">
          {marks.map((id) => (
            <i key={id} />
          ))}
        </span>
        Memory trail <span className="count meta">{count}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-[#070c23a8] backdrop-blur-xs" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-40 w-[min(92%,460px)] -translate-1/2 rounded-xl border border-rule bg-paper p-5 text-ink shadow-xl sm:p-6">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-[28px]">Memory trail</Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label="Close trail">
              <svg className="icon" aria-hidden="true">
                <use href="#x" />
              </svg>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-sm text-muted">
            Choose a memory to return to your latest visit.
          </Dialog.Description>
          <ol
            ref={(list) => {
              if (list) list.scrollTop = list.scrollHeight;
            }}
          >
            {ids.map((id, i) => {
              const active = id === current;
              return (
                <li key={id}>
                  <Button
                    aria-current={active ? 'step' : undefined}
                    className="rounded-sm hover:bg-track"
                    onClick={() => {
                      setOpen(false);
                      retrace(id);
                    }}
                  >
                    <span className="meta">{pad(i + 1)}</span>
                    {names[id]}
                    {active && <span className="meta ml-auto">Current</span>}
                  </Button>
                </li>
              );
            })}
          </ol>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
