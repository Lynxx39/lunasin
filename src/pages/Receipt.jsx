import { ArrowLeft, Printer, ReceiptText } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { clientName, fmtDate, paymentList, rupiah, terbilang, todayISO, totals } from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useEffect } from 'react';

const LINKS = [
  { href: '#/dashboard', label: 'Dashboard' },
  { href: '#/', label: 'Beranda' },
];
LINKS.ctaHref = '#/dashboard';

function readReceiptId() {
  const m = (window.location.hash || '').match(/[?&]i=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

export default function Receipt() {
  const { invoices, profile } = useStore();
  const id = readReceiptId();
  const inv = invoices.find(i => i.id === id);
  const t = inv ? totals(inv) : null;
  const history = inv ? paymentList(inv) : [];

  useEffect(() => {
    document.title = inv ? 'Kuitansi ' + inv.id + ' - Lunasin' : 'Kuitansi - Lunasin';
    return () => { document.title = 'Lunasin - Invoice Instan, Tracking DP & Tagihan WhatsApp'; };
  }, [inv]);

  if (!inv || !t || t.paid < t.total) {
    return (
      <>
        <Navbar current="" links={LINKS} />
        <main className="wrap public">
          <div className="empty" style={{ paddingTop: 72 }}>
            <div className="e-icon"><ReceiptText size={22} /></div>
            <h3>Kuitansi belum tersedia</h3>
            <p style={{ maxWidth: '44ch', margin: '0 auto 18px' }}>
              Kuitansi hanya dibuat untuk invoice yang sudah lunas. Catat pembayaran sampai sisa tagihan nol dulu.
            </p>
            <a className="btn btn-primary" href="#/dashboard"><ArrowLeft size={16} /> Kembali ke dashboard</a>
          </div>
        </main>
      </>
    );
  }

  const lastPay = history[history.length - 1];

  return (
    <>
      <Navbar current="#/dashboard" links={LINKS} />
      <main className="wrap public">
        <div className="public-top no-print">
          <a className="btn btn-ghost btn-sm" href="#/dashboard"><ArrowLeft size={15} /> Kembali</a>
          <button className="btn btn-soft btn-sm" type="button" onClick={() => window.print()}>
            <Printer size={15} /> Simpan sebagai PDF
          </button>
        </div>

        <article className="invoice-sheet receipt-sheet" aria-label={'Kuitansi ' + inv.id}>
          <header className="inv-header">
            <div className="inv-brand">
              <div className="inv-logo">{(profile.business || 'L').trim().charAt(0).toUpperCase()}</div>
              <div className="inv-from">
                <b>{profile.business || 'Bisnis Anda'}</b>
                <span>{profile.owner}{profile.role ? ' - ' + profile.role : ''}</span>
                <span>{profile.address}</span>
                <span>{profile.email}{profile.wa ? ' - ' + profile.wa : ''}</span>
              </div>
            </div>
            <div className="inv-meta">
              <div className="inv-kicker">Kuitansi</div>
              <div className="inv-id num">KW-{inv.id.replace(/^INV-/, '')}</div>
              <span className="receipt-paid-chip">Lunas</span>
            </div>
          </header>

          <div className="receipt-body">
            <p>
              Telah diterima pembayaran dari <b>{clientName(inv)}</b>
              {inv.client && inv.client.company && inv.client.company !== inv.client.name
                ? ' (' + inv.client.company + ')'
                : ''} sebesar
            </p>
            <div className="receipt-amount">{rupiah(t.paid)}</div>
            <p className="receipt-words">Terbilang: {terbilang(t.paid)} rupiah.</p>
            <p>
              Untuk pembayaran invoice <b className="num">{inv.id}</b> yang diterbitkan
              {' '}{fmtDate(inv.issued)}. Dengan ini invoice tersebut dinyatakan <b>lunas</b>.
            </p>
            {history.length > 0 && (
              <table className="inv-table" style={{ marginTop: 18 }}>
                <thead>
                  <tr><th>Tanggal</th><th>Metode</th><th className="num">Nominal</th></tr>
                </thead>
                <tbody>
                  {history.map(p => (
                    <tr key={p.id}>
                      <td>{fmtDate(p.date)}</td>
                      <td>{p.method}{p.note ? ' - ' + p.note : ''}</td>
                      <td className="num">{rupiah(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <footer className="receipt-foot">
            <div>
              <span className="pk">Dibuat</span>
              <b>{fmtDate(todayISO())}</b>
              {lastPay && <span className="small muted">Pembayaran terakhir {fmtDate(lastPay.date)}</span>}
            </div>
            <div className="receipt-sign">
              <span className="pk">Hormat kami</span>
              <b>{profile.owner}</b>
            </div>
          </footer>
        </article>
      </main>
    </>
  );
}
