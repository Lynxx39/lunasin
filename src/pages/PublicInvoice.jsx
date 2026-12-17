import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Landmark, MessageCircle, Printer, ReceiptText } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import StatusStamp from '../components/StatusStamp.jsx';
import {
  fmtDate, parseMoney, publicUrl, qrisPayload, readPublicPayload, rupiah,
  statusOf, totals, waMessage, DEFAULT_PROFILE,
} from '../lib/engine.js';
import { useEffect, useState } from 'react';

const LINKS = [{ href: '#/', label: 'Buat invoice sendiri' }];
LINKS.ctaHref = '#/dashboard';

const STAMP_TEXT = { lunas: 'LUNAS', dp: 'DP', belum: 'BELUM LUNAS', telat: 'TELAT' };

function loadPayload() {
  const payload = readPublicPayload(window.location.hash);
  if (!payload || !payload.i || !payload.i.id) return null;
  return { inv: payload.i, profile: Object.assign({}, DEFAULT_PROFILE, payload.p || {}) };
}

function InvoiceSheet({ inv, profile }) {
  const t = totals(inv);
  const st = statusOf(inv);
  const initial = (profile.business || 'L').trim().charAt(0).toUpperCase();
  const stampClass = st === 'lunas' ? 'stamp' : st === 'dp' ? 'stamp dp' : st === 'telat' ? 'stamp late' : 'stamp dp';

  return (
    <article className="invoice-sheet" aria-label={'Invoice ' + inv.id}>
      <div className="inv-stamp-wrap"><span className={stampClass}>{STAMP_TEXT[st]}</span></div>

      <header className="inv-header">
        <div className="inv-brand">
          <div className="inv-logo">{initial}</div>
          <div className="inv-from">
            <b>{profile.business || 'Bisnis Anda'}</b>
            <span>{profile.owner}{profile.role ? ' - ' + profile.role : ''}</span>
            <span>{profile.address}</span>
            <span>{profile.email}{profile.wa ? ' - ' + profile.wa : ''}</span>
          </div>
        </div>
        <div className="inv-meta">
          <div className="inv-kicker">Invoice</div>
          <div className="inv-id num">{inv.id}</div>
          <StatusStamp status={st} />
        </div>
      </header>

      <div className="inv-parties">
        <div className="party">
          <div className="pk">Ditagihkan ke</div>
          <b>{(inv.client && inv.client.name) || 'Klien'}</b>
          {inv.client && inv.client.company ? <span>{inv.client.company}</span> : null}
          {inv.client && inv.client.address ? <span>{inv.client.address}</span> : null}
          {inv.client && inv.client.email ? <span>{inv.client.email}</span> : null}
        </div>
        <div className="party">
          <div className="pk">Detail</div>
          <b>Terbit {fmtDate(inv.issued)}</b>
          <span>Jatuh tempo: <b>{fmtDate(inv.due)}</b></span>
          <span>{(inv.items || []).length} item pekerjaan</span>
        </div>
      </div>

      <table className="inv-table">
        <thead>
          <tr>
            <th>Deskripsi</th>
            <th className="num">Qty</th>
            <th className="num">Harga</th>
            <th className="num">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {(inv.items || []).map((it, i) => {
            const qty = parseMoney(it.qty) || 1;
            const price = parseMoney(it.price);
            return (
              <tr key={i}>
                <td>{i + 1}. {it.name || 'Item'}</td>
                <td className="num">{qty}</td>
                <td className="num">{rupiah(price)}</td>
                <td className="num">{rupiah(qty * price)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="inv-summary">
        <div className="sum-row"><span>Subtotal</span><span className="num">{rupiah(t.subtotal)}</span></div>
        {t.discount > 0 && <div className="sum-row"><span>Diskon</span><span className="num">- {rupiah(t.discount)}</span></div>}
        {t.tax > 0 && <div className="sum-row"><span>Pajak ({inv.taxPct || 0}%)</span><span className="num">{rupiah(t.tax)}</span></div>}
        <div className="sum-row grand"><span>Total</span><span className="num">{rupiah(t.total)}</span></div>
        {t.paid > 0 && <div className="sum-row paid"><span>Sudah dibayar (DP)</span><span className="num">- {rupiah(t.paid)}</span></div>}
        <div className="sum-row due"><span>Sisa tagihan</span><span className="num">{rupiah(t.due)}</span></div>
      </div>

      {inv.note ? <div className="inv-note"><b>Catatan:</b> {inv.note}</div> : null}

      <footer className="inv-footer">
        <span>Dibuat dengan Lunasin</span>
        <span>Terima kasih sudah bekerja sama.</span>
      </footer>
    </article>
  );
}

function PayPanel({ inv, profile }) {
  const t = totals(inv);
  const amount = t.due > 0 ? t.due : t.total;
  const qrisText = qrisPayload(amount, profile.business || 'Merchant', profile.city || 'Jakarta');
  const hasBank = profile.bankName || profile.bankNumber;

  return (
    <aside className="pay-panel no-print" aria-label="Pembayaran">
      <section className="panel pay-card">
        <div className="qris-box">
          <div className="qris-brand"><b>QRIS</b><span>Scan untuk bayar</span></div>
          <QRCodeSVG value={qrisText} size={190} bgColor="#ffffff" fgColor="#1E1A14" level="M" />
        </div>
        <div className="pay-amount">
          <span className="k">{t.due > 0 ? 'Sisa tagihan' : 'Total tagihan'}</span>
          <span className="v">{rupiah(amount)}</span>
        </div>
        <div style={{ marginTop: 12 }}>
          {hasBank ? (
            <>
              <div className="bank-line"><span className="k">Bank</span><span className="v">{profile.bankName || '-'}</span></div>
              <div className="bank-line"><span className="k">No. rekening</span><span className="v">{profile.bankNumber || '-'}</span></div>
              <div className="bank-line"><span className="k">Atas nama</span><span className="v">{profile.bankAccountName || '-'}</span></div>
            </>
          ) : (
            <p className="small muted">Hubungi pengirim invoice untuk info pembayaran.</p>
          )}
        </div>
        <p className="small muted" style={{ marginTop: 12 }}>
          QRIS demo (merchant ID contoh). Untuk pembayaran nyata, ganti dengan QRIS merchant Anda.
        </p>
      </section>

      <section className="panel pay-card" aria-label="Pengingat">
        <h3 style={{ marginBottom: 6 }}>Tagih dengan sopan</h3>
        <p className="small muted" style={{ marginBottom: 14 }}>
          Kirim pengingat WhatsApp berisi rincian invoice dan link pembayaran.
        </p>
        <a
          className="btn btn-wa btn-block"
          href={waMessage(inv, profile)}
          target="_blank" rel="noopener noreferrer"
        >
          <MessageCircle size={16} /> Tagih via WhatsApp
        </a>
      </section>
    </aside>
  );
}

export default function PublicInvoice() {
  const [data, setData] = useState(loadPayload);
  const { inv, profile } = data || {};

  useEffect(() => {
    if (inv) document.title = inv.id + ' - ' + (profile.business || 'Invoice');
    return () => { document.title = 'Lunasin - Invoice Instan, Tracking DP & Tagihan WhatsApp'; };
  }, [inv, profile]);

  if (!inv) {
    return (
      <>
        <Navbar current="" links={LINKS} />
        <main className="wrap public">
          <div className="empty" style={{ paddingTop: 72 }}>
            <div className="e-icon"><ReceiptText size={22} /></div>
            <h3>Invoice tidak ditemukan</h3>
            <p style={{ maxWidth: '40ch', margin: '0 auto 18px' }}>
              Link ini tidak berisi data invoice yang valid. Minta pengirimnya mengirim ulang link terbaru.
            </p>
            <a className="btn btn-primary" href="#/"><ArrowLeft size={16} /> Buat invoice baru</a>
          </div>
        </main>
      </>
    );
  }

  const url = publicUrl(inv, profile);

  return (
    <>
      <Navbar current="" links={LINKS} />
      <main className="wrap public">
        <div className="public-top">
          <a className="btn btn-ghost btn-sm" href="#/"><ArrowLeft size={15} /> Buka Lunasin</a>
          <button className="btn btn-soft btn-sm" type="button" onClick={() => window.print()}>
            <Printer size={15} /> Simpan sebagai PDF
          </button>
        </div>

        <div className="public-grid">
          <InvoiceSheet inv={inv} profile={profile} />
          <PayPanel inv={inv} profile={profile} />
        </div>

        <div className="public-qr-foot no-print">
          <div className="qris-box" style={{ padding: 10 }}>
            <QRCodeSVG value={url} size={104} bgColor="#ffffff" fgColor="#1E1A14" level="M" />
          </div>
          <p className="small muted">
            <Landmark size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
            Scan untuk membuka invoice ini di perangkat lain.
          </p>
        </div>
      </main>
    </>
  );
}
