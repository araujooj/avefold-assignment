import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useEffect, useState } from 'react';

export default function ThemePicker() {
  const [theme, setTheme] = useState('light');
  useEffect(() => setTheme(document.documentElement.dataset.theme || 'light'), []);

  function select(value: string) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    window.dispatchEvent(new Event('memex:theme'));
    try { localStorage.setItem('memex-card-theme', value); } catch {}
  }

  return (
    <RadioGroup aria-label="Color theme" value={theme} onValueChange={select}
      className="themes flex rounded-md bg-track p-1">
      {['Light', 'Dark'].map(label => (
        <Radio.Root key={label} value={label.toLowerCase()} aria-label={label}
          className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-sm text-[13px] font-medium text-muted transition-colors hover:text-ink data-checked:bg-sheet data-checked:text-ink data-checked:shadow-sm min-[761px]:min-w-21 min-[761px]:text-sm">
          <svg className="icon text-accent" aria-hidden="true">
            <use href={label === 'Light' ? '#sun' : '#moon'} />
          </svg>
          <span className="hidden min-[761px]:inline">{label}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
