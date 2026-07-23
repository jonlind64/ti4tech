import type { ThemePreference } from '../types';

interface Props { value: ThemePreference; onChange: (value: ThemePreference) => void; }

export function ThemeToggle({ value, onChange }: Props) {
  return <label className="theme-toggle">Theme <select aria-label="Color theme" value={value} onChange={(event) => onChange(event.target.value as ThemePreference)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>;
}
