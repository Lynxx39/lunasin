import { useEffect, useState } from 'react';
import { Banknote } from 'lucide-react';
import Modal from './Modal.jsx';
import { fmtDate, parseMoney, paymentList, rupiah, todayISO, totals } from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

const METHODS = ['Transfer bank', 'QRIS', 'Tunai', 'Lainnya'];

export default function PaymentModal({ invoice, onClose }) {
  const { invoices, updateInvoices } = useStore();
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState(METHODS[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (invoice) {
      const t = totals(invoice);
      setAmount(t.due ? String(t.due) : '');
      setDate(todayISO());
      setMethod(METHODS[0]);
      setNote('');
      setError('');
    }
  }, [invoice]);

  if (!invoice) return null;
  const t = totals(invoice);
  const history = paymentList(invoice);
  const value = parseMoney(amount);

  function submit(e) {
    e.preventDefault();
    if (value <= 0) { setError('Nominal harus lebih dari 0.'); return; }
    if (value > t.due) { setError('Nominal melebihi sisa tagihan (' + rupiah(t.due) + ').'); return; }
    const entry = { id: 'pay-' + Date.now(), date, amount: value, method, note: note.trim() };
    const payments = [...(Array.isArray(invoice.payments) ? invoice.payments : []), entry];
    updateInvoices(invoices.map(i => (i.id === invoice.id ? { ...i, payments } : i)));
    toast(rupiah(value) + ' dicatat untuk ' + invoice.id);
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={'Catat Pembayaran ' + invoice.id}
      id="payment-title"
      footer={(
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="submit" form="payment-form">Simpan Pembayaran</button>
        </>
      )}
    >
      <div className="pay-summary">
        <div><span className="k">Total</span><span className="v">{rupiah(t.total)}</span></div>
        <div><span className="k">Sudah dibayar</span><span className="v ok">{rupiah(t.paid)}</span></div>
        <div><span className="k">Sisa</span><span className="v accent">{rupiah(t.due)}</span></div>
      </div>

      <form id="payment-form" noValidate onSubmit={submit}>
        <div className="form-grid">
          <div className={'field' + (error ? ' invalid' : '')}>
            <label htmlFor="p-amount">Nominal (Rp)</label>
            <input className="input" id="p-amount" inputMode="numeric" placeholder="0" value={amount} onChange={e => { setAmount(e.target.value); setError(''); }} />
            <span className="field-error">{error || 'Nominal tidak valid.'}</span>
          </div>
          <div className="field">
            <label htmlFor="p-date">Tanggal bayar</label>
            <input className="input" id="p-date" type="date" max={todayISO()} value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="p-method">Metode</label>
            <select className="select" id="p-method" value={method} onChange={e => setMethod(e.target.value)}>
              {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="p-note">Catatan <span className="hint">(opsional)</span></label>
            <input className="input" id="p-note" placeholder="Misal: pelunasan via BCA" value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>
      </form>

      <div className="field-label" style={{ marginBottom: 4 }}>Riwayat pembayaran</div>
      {history.length === 0 ? (
        <p className="small muted">Belum ada pembayaran tercatat.</p>
      ) : (
        <ul className="pay-history">
          {history.map(p => (
            <li key={p.id}>
              <span className="ph-icon"><Banknote size={15} /></span>
              <span className="ph-main">
                <b>{rupiah(p.amount)}</b>
                <span>{fmtDate(p.date)} - {p.method}{p.note ? ' - ' + p.note : ''}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
