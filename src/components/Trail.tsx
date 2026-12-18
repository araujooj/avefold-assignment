import { Button } from '@base-ui/react/button';
import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useState } from 'react';

type Props = { initial: string; names: Record<string, string> };
const pad = (n: number) => String(n).padStart(2, '0');

export default function Trail({ initial, names }: Props) {
  const [route, setRoute] = useState<string[]>([initial]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function sync() {
      setOpen(false);
      setRoute(history.state?.route ?? [initial]);
    }
    sync();
    window.addEventListener('memex:visit', sync);
    return () => window.removeEventListener('memex:visit', sync);
  }, [initial]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger id="trail">
        <span className="marks" aria-hidden="true">
          {route.slice(-5).map((_, i) => <i key={i} />)}
        </span>
        Memory trail <span className="count meta">{pad(route.length)}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-[#070c23a8] backdrop-blur-xs" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-40 w-[min(92%,460px)] -translate-1/2 rounded-xl border border-rule bg-paper p-5 text-ink shadow-xl sm:p-6">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-[28px]">Memory trail</Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label="Close trail">
              <svg className="icon" aria-hidden="true"><use href="#x" /></svg>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-sm text-muted">
            Choose a visit to retrace your steps.
          </Dialog.Description>
          <ol ref={list => { if (list) list.scrollTop = list.scrollHeight; }}>
            {route.map((id, i) => {
              const current = i === route.length - 1;
              return (
                <li key={i}>
                  <Button aria-current={current ? 'step' : undefined}
                    className="rounded-sm hover:bg-track"
                    onClick={() => {
                      setOpen(false);
                      if (!current) history.go(i + 1 - route.length);
                    }}>
                    <span className="meta">{pad(i + 1)}</span>
                    {names[id]}
                    {current && <span className="meta ml-auto">Current</span>}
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
