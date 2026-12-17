import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from './Modal.jsx';
import { addDays, nextInvoiceId, parseMoney, rupiah, todayISO } from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

const blankItem = () => ({ name: '', qty: '1', price: '' });

function toForm(inv) {
  if (!inv) return null;
  return {
    client: inv.client.name || '',
    company: inv.client.company || '',
    wa: inv.client.wa || '',
    email: inv.client.email || '',
    issued: inv.issued,
    due: inv.due,
    items: (inv.items || []).map(it => ({ name: it.name, qty: String(it.qty), price: String(it.price) })),
    dp: inv.dp ? String(inv.dp) : '',
    discount: inv.discount ? String(inv.discount) : '',
    tax: inv.taxPct ? String(inv.taxPct) : '',
    note: inv.note || '',
  };
}

const emptyForm = () => ({
  client: '', company: '', wa: '', email: '',
  issued: todayISO(), due: addDays(todayISO(), 14),
  items: [blankItem()], dp: '', discount: '', tax: '', note: '',
});

export default function InvoiceEditor({ open, invoice, onClose }) {
  const { invoices, updateInvoices } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const clients = useMemo(() => {
    const map = new Map();
    invoices.forEach(i => {
      const c = i.client || {};
      const key = (c.name || '').trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, c);
    });
    return Array.from(map.values()).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }, [invoices]);

  function pickClient(name) {
    const found = clients.find(c => String(c.name).toLowerCase() === name.trim().toLowerCase());
    setForm(f => ({
      ...f,
      client: name,
      company: found ? (found.company || '') : f.company,
      wa: found ? (found.wa || '') : f.wa,
      email: found ? (found.email || '') : f.email,
    }));
  }

  useEffect(() => {
    if (!open) return;
    setForm(toForm(invoice) || emptyForm());
    setErrors({});
  }, [open, invoice]);

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const setItem = (idx, key, value) => setForm(f => ({
    ...f,
    items: f.items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)),
  }));

  const subtotal = useMemo(
    () => form.items.reduce((s, it) => s + (parseMoney(it.qty) || 1) * parseMoney(it.price), 0),
    [form.items]
  );
  const tax = Math.round(subtotal * (Number(String(form.tax).replace(',', '.')) || 0) / 100);
  const grand = Math.max(0, subtotal + tax - parseMoney(form.discount));

  function submit(e) {
    e.preventDefault();
    const validItems = form.items.filter(it => it.name.trim() && parseMoney(it.price) > 0);
    const next = {};
    if (!form.client.trim()) next.client = true;
    if (!form.due || (form.issued && form.due < form.issued)) next.due = true;
    if (!validItems.length) next.items = true;
    setErrors(next);
    if (Object.keys(next).length) return;

    const base = {
      client: {
        name: form.client.trim(),
        company: form.company.trim(),
        wa: form.wa.trim(),
        email: form.email.trim(),
        address: invoice ? invoice.client.address : '',
      },
      issued: form.issued,
      due: form.due,
      items: validItems.map(it => ({ name: it.name.trim(), qty: parseMoney(it.qty) || 1, price: parseMoney(it.price) })),
      dp: parseMoney(form.dp),
      discount: parseMoney(form.discount),
      taxPct: Number(String(form.tax).replace(',', '.')) || 0,
      note: form.note.trim(),
    };

    if (invoice) {
      updateInvoices(invoices.map(i => (i.id === invoice.id ? { ...i, ...base } : i)));
      toast('Invoice ' + invoice.id + ' diperbarui');
    } else {
      const created = { id: nextInvoiceId(invoices), createdAt: Date.now(), ...base };
      updateInvoices([created, ...invoices]);
      toast('Invoice ' + created.id + ' dibuat');
    }
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={invoice ? 'Edit ' + invoice.id : 'Invoice Baru'}
      id="editor-title"
      wide
      footer={(
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="submit" form="invoice-form">Simpan Invoice</button>
        </>
      )}
    >
      <form id="invoice-form" noValidate onSubmit={submit}>
        <div className="form-grid">
          <div className={'field' + (errors.client ? ' invalid' : '')}>
            <label htmlFor="f-client">Nama klien</label>
            <input className="input" id="f-client" autoComplete="off" list="client-list" value={form.client} onChange={e => set('client', e.target.value)} onBlur={e => e.target.value.trim() && pickClient(e.target.value)} />
            <datalist id="client-list">
              {clients.map(c => <option key={c.name} value={c.name} />)}
            </datalist>
            <span className="field-error">Nama klien wajib diisi.</span>
          </div>
          <div className="field">
            <label htmlFor="f-wa">WhatsApp klien <span className="hint">(08... / 62...)</span></label>
            <input className="input" id="f-wa" inputMode="tel" autoComplete="off" placeholder="08123456789" value={form.wa} onChange={e => set('wa', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-company">Perusahaan / catatan klien</label>
            <input className="input" id="f-company" autoComplete="off" value={form.company} onChange={e => set('company', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-email">Email klien <span className="hint">(opsional)</span></label>
            <input className="input" id="f-email" type="email" autoComplete="off" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-issued">Tanggal terbit</label>
            <input className="input" id="f-issued" type="date" value={form.issued} onChange={e => set('issued', e.target.value)} />
          </div>
          <div className={'field' + (errors.due ? ' invalid' : '')}>
            <label htmlFor="f-due">Jatuh tempo</label>
            <input className="input" id="f-due" type="date" value={form.due} onChange={e => set('due', e.target.value)} />
            <span className="field-error">Jatuh tempo tidak boleh sebelum tanggal terbit.</span>
          </div>
          <div className="field full">
            <span className="field-label">Item pekerjaan</span>
            <div className="items-editor">
              <div className="items-head">
                <span>Deskripsi</span><span>Qty</span><span>Harga satuan</span><span />
              </div>
              {form.items.map((it, idx) => (
                <div className="item-row" key={idx}>
                  <input className="input item-name" value={it.name} placeholder="Deskripsi jasa" aria-label={'Deskripsi item ' + (idx + 1)} onChange={e => setItem(idx, 'name', e.target.value)} />
                  <input className="input qty" value={it.qty} inputMode="numeric" aria-label={'Qty item ' + (idx + 1)} onChange={e => setItem(idx, 'qty', e.target.value)} />
                  <input className="input price num" value={it.price} inputMode="numeric" placeholder="Harga" aria-label={'Harga item ' + (idx + 1)} onChange={e => setItem(idx, 'price', e.target.value)} />
                  <button
                    className="btn btn-danger btn-icon item-del"
                    type="button"
                    aria-label={'Hapus item ' + (idx + 1)}
                    onClick={() => setForm(f => ({ ...f, items: f.items.length > 1 ? f.items.filter((_, i) => i !== idx) : [blankItem()] }))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <div className="items-foot">
                <button className="btn btn-soft btn-sm" type="button" onClick={() => setForm(f => ({ ...f, items: [...f.items, blankItem()] }))}>
                  <Plus size={15} /> Tambah item
                </button>
                <div className="totals-mini">
                  <div className="t-row"><span>Subtotal</span><span className="num">{rupiah(subtotal)}</span></div>
                  <div className="t-row grand"><span>Total</span><span className="num">{rupiah(grand)}</span></div>
                </div>
              </div>
            </div>
            {errors.items && <span className="field-error" style={{ display: 'block' }}>Minimal satu item dengan deskripsi dan harga.</span>}
          </div>
          <div className="field">
            <label htmlFor="f-dp">DP / sudah dibayar (Rp)</label>
            <input className="input" id="f-dp" inputMode="numeric" placeholder="0" value={form.dp} onChange={e => set('dp', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-discount">Diskon (Rp)</label>
            <input className="input" id="f-discount" inputMode="numeric" placeholder="0" value={form.discount} onChange={e => set('discount', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-tax">Pajak (%)</label>
            <input className="input" id="f-tax" inputMode="decimal" placeholder="0" value={form.tax} onChange={e => set('tax', e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="f-note">Catatan invoice <span className="hint">(opsional)</span></label>
            <textarea className="textarea" id="f-note" rows={2} placeholder="Misal: DP 50% sudah diterima, sisanya sebelum pengiriman file final." value={form.note} onChange={e => set('note', e.target.value)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
