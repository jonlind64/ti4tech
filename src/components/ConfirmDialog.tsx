import { Dialog } from './Dialog';

interface Props { title: string; message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void; onCancel: () => void; }
export function ConfirmDialog({ title, message, confirmLabel, danger = false, onConfirm, onCancel }: Props) {
  return <Dialog title={title} onClose={onCancel}><p>{message}</p><div className="dialog-actions"><button className="button button--quiet" onClick={onCancel}>Cancel</button><button className={`button ${danger ? 'button--danger' : 'button--primary'}`} onClick={onConfirm}>{confirmLabel}</button></div></Dialog>;
}
