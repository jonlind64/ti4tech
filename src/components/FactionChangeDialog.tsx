import type { FactionSetup } from '../types';
import { Dialog } from './Dialog';

interface Props { faction: FactionSetup; onKeep: () => void; onResetAndApply: () => void; onCancel: () => void; }
export function FactionChangeDialog({ faction, onKeep, onResetAndApply, onCancel }: Props) {
  return <Dialog title="Change faction with existing technology state?" onClose={onCancel}><p>You have researched or planned technologies already. Choose how to handle that game state for {faction.name}.</p><div className="dialog-actions dialog-actions--stack"><button className="button button--quiet" onClick={onKeep}>Keep current technology state</button><button className="button button--primary" onClick={onResetAndApply}>Reset and apply faction starting technologies</button><button className="button button--quiet" onClick={onCancel}>Cancel faction change</button></div></Dialog>;
}
