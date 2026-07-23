import type { TechColor } from '../types';

interface Props {
  color: TechColor;
  count?: number;
}

export function PrerequisiteBadge({ color, count = 1 }: Props) {
  const label = `${count > 1 ? `${count} ` : ''}${color} prerequisite${count > 1 ? 's' : ''}`;
  return (
    <span className={`prerequisite prerequisite--${color}`} aria-label={label} title={label}>
      <span aria-hidden="true">◆</span>
      <span>{count > 1 ? count : ''}</span>
      <span className="prerequisite__text">{color}</span>
    </span>
  );
}
