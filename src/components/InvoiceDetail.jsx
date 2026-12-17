import { Banknote, Check, ExternalLink, Pencil, Share2 } from 'lucide-react';
import Modal from './Modal.jsx';
import StatusStamp from './StatusStamp.jsx';
import { clientName, fmtDate, paymentList, rupiah, statusOf, totals } from '../lib/engine.js';

export default function InvoiceDetail({ invoice, onClose, onEdit, onShare, onPay, onMarkPaid }) {
  if (!invoice) return null;
  const t = totals(invoice);
  const st = statusOf(invoice);
  const history = paymentList(invoice);

  return (
    <Modal
      open
      onClose={onClose}
      title={invoice.id}
      id="detail-title"
      footer={(
        <>
          <button className="btn btn-ghost" type="button" onClick={() => onShare(invoice)}><Share2 size={16} /> Bagikan</button>
          <button className="btn btn-soft" type="button" onClick={() => onEdit(invoice)}><Pencil size={16} /> Edit</button>
          {st !== 'lunas' && (
            <>
              <button className="btn btn-soft" type="button" onClick={() => onPay(invoice)}><Banknote size={16} /> Catat bayar</button>
              <button className="btn btn-primary" type="button" onClick={() => onMarkPaid(invoice)}><Check size={16} /> Tandai lunas</button>
            </>
          )}
          {st === 'lunas' && (
            <a className="btn btn-primary" href={'#/kuitansi?i=' + invoice.id}><ExternalLink size={16} /> Lihat kuitansi</a>
          )}
        </>
      )}
    >
      <div className="detail-head">
        <div>
          <div className="detail-client">{clientName(invoice)}</div>
          <div className="small muted">
            {invoice.client && invoice.client.company ? invoice.client.company + ' - ' : ''}
            Terbit {fmtDate(invoice.issued)} - jatuh tempo {fmtDate(invoice.due)}
          </div>
        </div>
        <StatusStamp status={st} />
      </div>

      <div className="pay-summary">
        <div><span className="k">Total</span><span className="v">{rupiah(t.total)}</span></div>
        <div><span className="k">Dibayar</span><span className="v ok">{rupiah(t.paid)}</span></div>
        <div><span className="k">Sisa</span><span className="v accent">{rupiah(t.due)}</span></div>
      </div>

      <table className="inv-table" style={{ marginTop: 4 }}>
        <thead>
          <tr><th>Item</th><th className="num">Qty</th><th className="num">Jumlah</th></tr>
        </thead>
        <tbody>
          {(invoice.items || []).map((it, i) => (
            <tr key={i}>
              <td>{it.name}</td>
              <td className="num">{it.qty}</td>
              <td className="num">{rupiah((Number(it.qty) || 1) * (Number(it.price) || 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="field-label" style={{ margin: '18px 0 8px' }}>Riwayat pembayaran</div>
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
