import { useState } from 'react';
import type { FactionSetup, Technology } from '../types';
import { Dialog } from './Dialog';

interface Props { faction: FactionSetup; technologies: Technology[]; onApply: (ids: string[]) => void; onDismiss: () => void; }
export function FactionSetupDialog({ faction, technologies, onApply, onDismiss }: Props) {
  const [choice, setChoice] = useState(faction.startingTechnologyChoice?.technologyIds[0] ?? '');
  const names = (ids: string[]) => ids.map((id) => technologies.find((technology) => technology.id === id)?.name ?? id);
  const selected = [...faction.startingTechnologyIds, ...(faction.startingTechnologyChoice ? [choice] : [])].filter(Boolean);
  return <Dialog title="Apply this faction’s starting technologies?" onClose={onDismiss}><p>Apply the Base Game starting technologies for {faction.name}. You can edit them afterwards.</p>{faction.startingTechnologyChoice && <label className="dialog-select" htmlFor="starting-choice">Choose {faction.startingTechnologyChoice.count} starting technology<select id="starting-choice" value={choice} onChange={(event) => setChoice(event.target.value)}>{faction.startingTechnologyChoice.technologyIds.map((id) => <option value={id} key={id}>{technologies.find((technology) => technology.id === id)?.name ?? id}</option>)}</select></label>}<p className="dialog-note">{names(selected).join(', ') || 'This faction has no starting technologies.'}</p><div className="dialog-actions"><button className="button button--quiet" onClick={onDismiss}>Not now</button><button className="button button--primary" onClick={() => onApply(selected)}>Apply</button></div></Dialog>;
}
