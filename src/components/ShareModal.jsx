import { useEffect, useRef } from 'react';
import { Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Modal from './Modal.jsx';
import { publicUrl, waMessage } from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

export default function ShareModal({ invoice, onClose }) {
  const { profile } = useStore();
  const toast = useToast();
  const inputRef = useRef(null);

  useEffect(() => {
    if (invoice) setTimeout(() => inputRef.current && inputRef.current.select(), 80);
  }, [invoice]);

  if (!invoice) return null;
  const url = publicUrl(invoice, profile);

  async function copy() {
    inputRef.current.select();
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(url);
      else document.execCommand('copy');
      toast('Link disalin');
    } catch {
      document.execCommand('copy');
      toast('Link disalin');
    }
  }

  return (
    <Modal open onClose={onClose} title={'Bagikan ' + invoice.id} id="share-title">
      <p className="small muted" style={{ marginBottom: 12 }}>
        Link publik berisi rincian invoice, QRIS pembayaran, dan tombol tagih WhatsApp.
      </p>
      <div style={{ display: 'grid', justifyItems: 'center', marginBottom: 16 }}>
        <div className="qris-box" style={{ padding: 12 }}>
          <QRCodeSVG value={url} size={168} bgColor="#ffffff" fgColor="#1E1A14" level="M" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="share-url">Link invoice</label>
        <input ref={inputRef} className="input" id="share-url" readOnly value={url} style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
      </div>
      <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
        <button className="btn btn-primary btn-block" type="button" onClick={copy}><Copy size={16} /> Salin link</button>
        <a className="btn btn-ghost btn-block" href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Buka halaman invoice</a>
        <a className="btn btn-wa btn-block" href={waMessage(invoice, profile)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Kirim via WhatsApp</a>
      </div>
    </Modal>
  );
}
