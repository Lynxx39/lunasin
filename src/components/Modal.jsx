import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useBodyLock } from '../lib/hooks.js';

export default function Modal({ open, onClose, title, id, children, footer, wide }) {
  useBodyLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="scrim open"
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" style={wide ? undefined : { maxWidth: 620 }}>
        <div className="modal-head">
          <h2 id={id}>{title}</h2>
          <button className="btn btn-ghost btn-icon" type="button" aria-label="Tutup" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
