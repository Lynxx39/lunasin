import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { DEFAULT_PROFILE } from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

const FIELDS = [
  ['business', 'Nama bisnis', 'text'],
  ['owner', 'Nama Anda', 'text'],
  ['role', 'Jasa / bidang', 'text'],
  ['wa', 'WhatsApp bisnis', 'tel'],
  ['email', 'Email', 'email'],
  ['city', 'Kota', 'text'],
  ['address', 'Alamat', 'text'],
  ['bankName', 'Bank / e-wallet', 'text'],
  ['bankAccountName', 'Atas nama', 'text'],
  ['bankNumber', 'Nomor rekening', 'text'],
];

export default function ProfileModal({ open, onClose }) {
  const { profile, updateProfile, resetAll } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(profile);

  useEffect(() => { if (open) setForm(profile); }, [open, profile]);

  function save() {
    updateProfile({
      ...form,
      business: form.business.trim() || profile.business,
      owner: form.owner.trim() || profile.owner,
      template: form.template.trim() || DEFAULT_PROFILE.template,
    });
    toast('Profil bisnis disimpan');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Profil Bisnis"
      id="profile-title"
      footer={(
        <>
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            onClick={() => {
              if (!confirm('Reset semua invoice dan profil ke data contoh?')) return;
              resetAll();
              toast('Data contoh dipulihkan');
              onClose();
            }}
          >
            Reset data contoh
          </button>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="button" onClick={save}>Simpan Profil</button>
        </>
      )}
    >
      <form className="form-grid" onSubmit={e => { e.preventDefault(); save(); }}>
        {FIELDS.map(([key, label, type]) => (
          <div className={'field' + (key === 'address' || key === 'bankNumber' ? ' full' : '')} key={key}>
            <label htmlFor={'p-' + key}>{label}</label>
            <input
              className="input"
              id={'p-' + key}
              type={type}
              inputMode={type === 'tel' ? 'tel' : undefined}
              value={form[key] || ''}
              onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            />
          </div>
        ))}
        <div className="field full">
          <label htmlFor="p-template">Template pesan tagihan WhatsApp</label>
          <textarea className="textarea" id="p-template" rows={4} value={form.template} onChange={e => setForm(f => ({ ...f, template: e.target.value }))} />
          <span className="hint">Kode: {'{nama} {invoice} {jumlah} {jatuh_tempo} {link} {pengirim}'}</span>
        </div>
      </form>
    </Modal>
  );
}
