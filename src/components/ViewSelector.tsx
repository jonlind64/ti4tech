import type { ViewMode } from '../types';

interface Props { value: ViewMode; onChange: (view: ViewMode) => void; }
export function ViewSelector({ value, onChange }: Props) {
  return <div className="view-selector" role="group" aria-label="Technology card view"><span>View</span><button className={value === 'compact' ? 'is-active' : ''} aria-pressed={value === 'compact'} onClick={() => onChange('compact')}>Compact</button><button className={value === 'detailed' ? 'is-active' : ''} aria-pressed={value === 'detailed'} onClick={() => onChange('detailed')}>Detailed</button></div>;
}
