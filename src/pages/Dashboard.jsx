import { useEffect, useMemo, useState } from 'react';
import {
  Banknote, ChartColumn, Clock, Copy, Download, ExternalLink, Eye, FileCheck2, MessageCircle,
  Pencil, Plus, ReceiptText, Search, Send, Settings2, Trash2, TriangleAlert, Wallet,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import StatusStamp from '../components/StatusStamp.jsx';
import InvoiceEditor from '../components/InvoiceEditor.jsx';
import PaymentModal from '../components/PaymentModal.jsx';
import ProfileModal from '../components/ProfileModal.jsx';
import ShareModal from '../components/ShareModal.jsx';
import InvoiceDetail from '../components/InvoiceDetail.jsx';
import {
  STATUS_LABEL, clientName, describe, fmtDate, nextInvoiceId, revenueByMonth,
  rupiah, statusOf, todayISO, totals, waMessage,
} from '../lib/engine.js';
import { useStore } from '../store/StoreContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

const LINKS = [
  { href: '#/dashboard', label: 'Dashboard' },
  { href: '#/', label: 'Beranda' },
];
LINKS.ctaHref = '#/dashboard';

const FILTERS = ['all', 'belum', 'dp', 'telat', 'lunas'];
const FILTER_LABEL = { all: 'Semua', belum: 'Belum', dp: 'DP', telat: 'Telat', lunas: 'Lunas' };
const RANK = { telat: 0, dp: 1, belum: 2, lunas: 3 };

export default function Dashboard() {
  const { invoices, profile, updateInvoices } = useStore();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState({ open: false, invoice: null });
  const [profileOpen, setProfileOpen] = useState(false);
  const [share, setShare] = useState(null);
  const [detail, setDetail] = useState(null);
  const [paying, setPaying] = useState(null);
  const today = todayISO();

  const counts = useMemo(() => {
    const c = { all: invoices.length, belum: 0, dp: 0, telat: 0, lunas: 0 };
    invoices.forEach(i => { c[statusOf(i)] += 1; });
    return c;
  }, [invoices]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices
      .slice()
      .sort((a, b) => (RANK[statusOf(a)] - RANK[statusOf(b)]) || ((b.createdAt || 0) - (a.createdAt || 0)))
      .filter(inv => {
        if (filter !== 'all' && statusOf(inv) !== filter) return false;
        if (!q) return true;
        const hay = [inv.id, clientName(inv), inv.client && inv.client.company, ...(inv.items || []).map(i => i.name)]
          .join(' ').toLowerCase();
        return hay.includes(q);
      });
  }, [invoices, filter, query]);

  const stats = useMemo(() => {
    const open = invoices.filter(i => statusOf(i) !== 'lunas');
    const outstanding = open.reduce((s, i) => s + totals(i).due, 0);
    const overdue = invoices.filter(i => statusOf(i) === 'telat').reduce((s, i) => s + totals(i).due, 0);
    const thisMonth = today.slice(0, 7);
    const paidThisMonth = invoices
      .filter(i => i.issued.slice(0, 7) === thisMonth)
      .reduce((s, i) => { const t = totals(i); return s + Math.min(t.paid, t.total); }, 0);
    return { open: open.length, outstanding, overdue, paidThisMonth };
  }, [invoices, today]);

  const chart = useMemo(() => {
    const rev = revenueByMonth(invoices, 6);
    const max = Math.max(1, ...rev.map(r => r.value));
    const total = rev.reduce((s, r) => s + r.value, 0);
    return { rev, max, total };
  }, [invoices]);

  const quick = useMemo(
    () => invoices.filter(i => statusOf(i) === 'telat').sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3),
    [invoices]
  );

  useEffect(() => {
    document.title = 'Dashboard - Lunasin';
  }, []);

  function markPaid(inv) {
    const t = totals(inv);
    if (t.due <= 0) return;
    const entry = { id: 'pay-' + Date.now(), date: today, amount: t.due, method: 'Pelunasan', note: 'Ditandai lunas dari dashboard' };
    updateInvoices(invoices.map(i => (
      i.id === inv.id ? { ...i, payments: [...(Array.isArray(i.payments) ? i.payments : []), entry] } : i
    )));
    toast(inv.id + ' ditandai lunas');
  }

  function removeInvoice(inv) {
    if (!window.confirm('Hapus ' + inv.id + ' untuk ' + clientName(inv) + '? Tindakan ini tidak bisa dibatalkan.')) return;
    updateInvoices(invoices.filter(i => i.id !== inv.id));
    if (detail && detail.id === inv.id) setDetail(null);
    toast(inv.id + ' dihapus');
  }

  function duplicateInvoice(inv) {
    const copy = {
      ...JSON.parse(JSON.stringify(inv)),
      id: nextInvoiceId(invoices),
      issued: today,
      due: (() => { const d = new Date(today + 'T00:00:00'); d.setDate(d.getDate() + 14); return d.toISOString().slice(0, 10); })(),
      dp: 0,
      payments: [],
      createdAt: Date.now(),
    };
    updateInvoices([copy, ...invoices]);
    toast('Duplikat dibuat: ' + copy.id);
  }

  function exportCsv() {
    const rows = [['Invoice', 'Klien', 'Terbit', 'Jatuh tempo', 'Status', 'Total', 'Dibayar', 'Sisa']];
    invoices.forEach(i => {
      const t = totals(i);
      rows.push([i.id, clientName(i), i.issued, i.due, STATUS_LABEL[statusOf(i)], t.total, t.paid, t.due]);
    });
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lunasin-invoice-' + today + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('CSV diunduh');
  }

  return (
    <>
      <Navbar current="#/dashboard" links={LINKS} />
      <main className="wrap app">
        <div className="app-head">
          <div>
            <h1>Buku Tagihan</h1>
            <p>Hari ini {fmtDate(today)} - {invoices.length} invoice tercatat.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost btn-sm" type="button" onClick={exportCsv}><Download size={15} />Ekspor CSV</button>
            <button className="btn btn-accent" type="button" onClick={() => setEditor({ open: true, invoice: null })}><Plus size={16} />Buat Invoice</button>
          </div>
        </div>

        <div className="app-grid">
          <section aria-label="Daftar invoice">
            <div className="panel">
              <div className="toolbar">
                <label className="search">
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder="Cari klien, invoice, item..."
                    aria-label="Cari invoice"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </label>
                <div className="filters" role="group" aria-label="Filter status">
                  {FILTERS.map(f => (
                    <button
                      key={f}
                      className="chip"
                      aria-pressed={filter === f}
                      onClick={() => setFilter(f)}
                      type="button"
                    >
                      {FILTER_LABEL[f]} <span className="c">{counts[f]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {visible.length === 0 ? (
                <div className="empty">
                  <div className="e-icon"><ReceiptText size={22} /></div>
                  <h3>Tidak ada invoice</h3>
                  <p>Coba ubah filter atau kata kunci pencarian.</p>
                </div>
              ) : (
                <div className="table-wrap">
                <table className="ledger">
                  <thead>
                    <tr>
                      <th>Klien / Invoice</th>
                      <th>Status</th>
                      <th>Jatuh Tempo</th>
                      <th style={{ textAlign: 'right' }}>Sisa</th>
                      <th><span className="sr-only">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map(inv => {
                      const t = totals(inv);
                      const st = statusOf(inv);
                      const waLabel = st === 'lunas' ? 'Ucapan terima kasih' : st === 'telat' ? 'Tagih pelunasan' : 'Kirim pengingat';
                      return (
                        <tr key={inv.id}>
                          <td>
                            <span className="who">{clientName(inv)}</span>
                            <span className="desc">{inv.id} - {describe(inv)}</span>
                          </td>
                          <td><StatusStamp status={st} /></td>
                          <td><span className={'due' + (st === 'telat' ? ' late' : '')}>{fmtDate(inv.due)}</span></td>
                          <td className="amount">{st === 'lunas' ? <span style={{ color: 'var(--ok)' }}>Lunas</span> : rupiah(t.due)}</td>
                          <td>
                            <div className="row-actions">
                              <a
                                className={'btn btn-icon ' + (st === 'lunas' ? 'btn-soft' : 'btn-wa')}
                                href={waMessage(inv, profile)}
                                target="_blank" rel="noopener noreferrer"
                                aria-label={waLabel + ' WhatsApp'}
                                title={waLabel}
                              >
                                <MessageCircle size={16} />
                              </a>
                              <button className="btn btn-soft btn-icon" type="button" onClick={() => setDetail(inv)} aria-label={'Detail ' + inv.id} title="Detail"><Eye size={16} /></button>
                              {st !== 'lunas' && (
                                <button className="btn btn-soft btn-icon" type="button" onClick={() => setPaying(inv)} aria-label={'Catat pembayaran ' + inv.id} title="Catat pembayaran"><Banknote size={16} /></button>
                              )}
                              {st === 'lunas' && (
                                <a className="btn btn-soft btn-icon" href={'#/kuitansi?i=' + inv.id} aria-label={'Kuitansi ' + inv.id} title="Kuitansi"><FileCheck2 size={16} /></a>
                              )}
                              <button className="btn btn-soft btn-icon" type="button" onClick={() => setShare(inv)} aria-label="Bagikan invoice" title="Bagikan"><ExternalLink size={16} /></button>
                              <button className="btn btn-soft btn-icon" type="button" onClick={() => setEditor({ open: true, invoice: inv })} aria-label="Edit invoice" title="Edit"><Pencil size={16} /></button>
                              <button className="btn btn-soft btn-icon" type="button" onClick={() => duplicateInvoice(inv)} aria-label="Duplikat invoice" title="Duplikat"><Copy size={16} /></button>
                              <button className="btn btn-danger btn-icon" type="button" onClick={() => removeInvoice(inv)} aria-label="Hapus invoice" title="Hapus"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              )}
            </div>
          </section>

          <aside className="rail" aria-label="Ringkasan">
            <section className="panel stat-card">
              <div className="stat-label"><Wallet size={14} />Total piutang</div>
              <div className="stat-value">{rupiah(stats.outstanding)}</div>
              <div className="stat-sub">dari {stats.open} invoice belum lunas</div>
              <div className="stat-split">
                <div><div className="k">{rupiah(stats.paidThisMonth)}</div><div className="v">Sudah masuk bulan ini</div></div>
                <div><div className="k">{rupiah(stats.overdue)}</div><div className="v">Lewat jatuh tempo</div></div>
              </div>
            </section>

            <section className="panel stat-card">
              <div className="stat-label"><ChartColumn size={14} />Rekap omzet 6 bulan</div>
              <div className="chart" role="img" aria-label="Grafik omzet 6 bulan terakhir">
                {chart.rev.map((r, i) => (
                  <div key={r.key} className={'bar-col' + (i === chart.rev.length - 1 ? ' now' : '')} title={r.label + ': ' + rupiah(r.value)}>
                    <b>{r.value ? Math.round(r.value / 1000) + 'rb' : ''}</b>
                    <div className="bar" style={{ height: Math.max(3, Math.round(r.value / chart.max * 100)) + '%', animationDelay: i * 60 + 'ms' }} />
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>
              <p className="small muted" style={{ marginTop: 26 }}>
                Total {rupiah(chart.total)} dalam 6 bulan terakhir. Bar oranye = bulan ini.
              </p>
            </section>

            <section className="panel stat-card">
              <div className="stat-label"><Clock size={14} />Perlu ditindak</div>
              <div className="quick-list">
                {quick.length === 0 && <p className="small muted" style={{ padding: '10px 0' }}>Tidak ada tagihan telat. Kerja bagus.</p>}
                {quick.map(inv => {
                  const days = Math.round((new Date(today) - new Date(inv.due)) / 86400000);
                  return (
                    <div className="quick-item" key={inv.id}>
                      <div className="qi-icon bad"><TriangleAlert size={16} /></div>
                      <div className="qi-main">
                        <b>{clientName(inv)}</b>
                        <span>{rupiah(totals(inv).due)} - telat {days} hari</span>
                      </div>
                      <a className="btn btn-soft btn-icon" href={waMessage(inv, profile, 'telat')} target="_blank" rel="noopener noreferrer" aria-label={'Tagih ' + clientName(inv)}><Send size={15} /></a>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel stat-card">
              <div className="stat-label"><Settings2 size={14} />Profil bisnis</div>
              <p className="small muted" style={{ margin: '8px 0 12px' }}>{profile.business} - {profile.owner}</p>
              <button className="btn btn-ghost btn-sm btn-block" type="button" onClick={() => setProfileOpen(true)}>Atur profil &amp; template tagihan</button>
            </section>
          </aside>
        </div>
      </main>

      <InvoiceEditor
        open={editor.open}
        invoice={editor.invoice}
        onClose={() => setEditor({ open: false, invoice: null })}
      />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      {share && <ShareModal invoice={share} onClose={() => setShare(null)} />}
      {detail && (
        <InvoiceDetail
          invoice={invoices.find(i => i.id === detail.id) || detail}
          onClose={() => setDetail(null)}
          onEdit={inv => { setDetail(null); setEditor({ open: true, invoice: inv }); }}
          onShare={inv => { setDetail(null); setShare(inv); }}
          onPay={inv => { setDetail(null); setPaying(inv); }}
          onMarkPaid={inv => { markPaid(inv); }}
        />
      )}
      {paying && <PaymentModal invoice={invoices.find(i => i.id === paying.id) || paying} onClose={() => setPaying(null)} />}
    </>
  );
}
