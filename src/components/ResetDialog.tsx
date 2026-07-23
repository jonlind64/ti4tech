interface Props {
  kind: 'progress' | 'all' | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetDialog({ kind, onCancel, onConfirm }: Props) {
  if (!kind) return null;
  const isAll = kind === 'all';
  return <div className="dialog-backdrop" role="presentation"><section className="reset-dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title" aria-describedby="reset-description"><p className="eyebrow">Confirm reset</p><h2 id="reset-title">{isAll ? 'Reset the entire app?' : 'Clear all research progress?'}</h2><p id="reset-description">{isAll ? 'This will clear your faction, research, plan, filters, and display preferences.' : 'This will clear researched technologies and the planned technology queue. Your selected faction and filters will remain.'}</p><div className="dialog-actions"><button className="button button--quiet" autoFocus onClick={onCancel}>Cancel</button><button className="button button--danger" onClick={onConfirm}>{isAll ? 'Reset everything' : 'Clear progress'}</button></div></section></div>;
}
