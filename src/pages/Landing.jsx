import { Check, FileText, Link2, QrCode, Wallet, MessageCircle, ChartColumn, Zap, Banknote, Clock, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { useReveal } from '../lib/hooks.js';

const LINKS = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#harga', label: 'Harga' },
  { href: '#/dashboard', label: 'Dashboard' },
];
LINKS.ctaHref = '#/dashboard';

const FEATURES = [
  { Icon: FileText, title: 'Invoice 30 detik', body: 'Form simpel: klien, item jasa, harga. Langsung jadi invoice rapi dengan nomor otomatis.' },
  { Icon: Link2, title: 'Link publik + QRIS + PDF', body: 'Klien buka satu link: rincian, QRIS untuk bayar, dan tombol simpan PDF. Tanpa login.' },
  { Icon: Wallet, title: 'Tracking DP & status', body: 'DP masuk setengah? Status berubah otomatis jadi DP, Belum Lunas, Telat, atau Lunas.' },
  { Icon: MessageCircle, title: 'Reminder WhatsApp 1 klik', body: 'Pesan sopan sudah terisi nama, jumlah, jatuh tempo, dan link. Tinggal kirim.' },
  { Icon: ChartColumn, title: 'Rekap omzet bulanan', body: 'Grafik 6 bulan, total piutang, dan yang telat - langsung di dashboard.' },
  { Icon: QrCode, title: 'Data tetap di perangkat', body: 'Tanpa akun ribet. Semua tersimpan lokal di browser Anda, cepat dan privat.' },
];

const PLANS = [
  {
    name: 'Gratis', price: 'Rp 0', cta: 'Mulai gratis', ctaClass: 'btn-ghost', pro: false,
    items: ['5 invoice per bulan', 'Link publik + QRIS + PDF', 'Reminder WhatsApp', 'Rekap omzet dasar'],
  },
  {
    name: 'Pro', price: 'Rp 59rb', suffix: '/ bulan', cta: 'Coba Pro', ctaClass: 'btn-accent', pro: true,
    items: ['Invoice tanpa batas', 'Logo & brand custom', 'Laporan omzet & pajak', 'Template pesan tagihan custom'],
  },
];

const MARQUEE = [
  { Icon: Zap, label: 'invoice 30 detik' },
  { Icon: QrCode, label: 'QRIS siap scan' },
  { Icon: FileText, label: 'PDF rapi' },
  { Icon: MessageCircle, label: 'reminder sopan' },
  { Icon: Banknote, label: 'DP otomatis' },
  { Icon: ChartColumn, label: 'rekap omzet' },
  { Icon: Clock, label: 'jatuh tempo ke-track' },
  { Icon: ShieldCheck, label: 'data lokal, privat' },
];

const BASE = import.meta.env.BASE_URL;
const SHOTS = [
  { src: `${BASE}assets/hero-studio.jpg`, alt: 'Meja kerja freelancer dengan laptop dan dokumen tagihan', tag: 'Kerja dari mana aja', caption: 'studio / 01', size: 'big' },
  { src: `${BASE}assets/qris-pay.jpg`, alt: 'Pembayaran QR di lapak dengan ponsel', tag: 'Dibayar tanpa drama', caption: 'qris / 02' },
  { src: `${BASE}assets/story-vendor.jpg`, alt: 'Fotografer sedang memegang kamera', tag: 'Untuk yang jual jasa', caption: 'vendor / 03' },
  { src: `${BASE}assets/invoice-paper.jpg`, alt: 'Lembar invoice dan dokumen di atas meja', tag: 'Rapi dari awal', caption: 'tagihan / 04' },
  { src: `${BASE}assets/hands-money.jpg`, alt: 'Tangan memegang uang tunai hasil pembayaran', tag: 'Yang ditunggu', caption: 'lunas / 05' },
  { src: `${BASE}assets/shop-owner.jpg`, alt: 'Pemilik usaha kecil di dalam tokonya', tag: 'UMKM naik kelas', caption: 'vibes / 06', size: 'wide' },
];

const STEPS = [
  { Icon: FileText, title: 'Bikin invoice', body: 'Isi klien, jasa, harga. Nomor invoice dan status dibuat otomatis.' },
  { Icon: QrCode, title: 'Kirim satu link', body: 'Klien buka link publik: rincian, QRIS untuk bayar, dan PDF siap simpan.' },
  { Icon: MessageCircle, title: 'Ditagih sopan', body: 'Reminder WhatsApp 1 klik, rekap omzet bulanan ikut beres.' },
];

function VisualStrip() {
  const ref = useReveal();
  return (
    <section className="section" aria-label="Cuplikan Lunasin">
      <div className="wrap">
        <span className="eyebrow">Rasanya kayak buku kas, bukan SaaS</span>
        <h2 style={{ maxWidth: '24ch' }}>Tagih klien tanpa harus jadi orang galak.</h2>
        <div className="collage reveal" ref={ref}>
          {SHOTS.map(s => (
            <figure className={'shot' + (s.size ? ' ' + s.size : '')} key={s.caption}>
              <img src={s.src} alt={s.alt} loading="lazy" width="1024" height="768" />
              <span className="tag">{s.tag}</span>
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...MARQUEE, ...MARQUEE].map(({ Icon, label }, i) => (
              <span className="marquee-chip" key={i}><Icon size={14} />{label}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const ref = useReveal();
  return (
    <section className="section" aria-labelledby="alur-title">
      <div className="wrap">
        <span className="eyebrow">Alurnya sesimpel chat</span>
        <h2 id="alur-title">Dari jasa jadi lunas, tiga langkah.</h2>
        <div className="steps reveal" ref={ref}>
          {STEPS.map(({ Icon, title, body }, i) => (
            <article className="step" key={title}>
              <Icon className="step-icon" size={22} aria-hidden="true" />
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Feature({ Icon, title, body }) {
  const ref = useReveal();
  return (
    <article className="feature reveal" ref={ref}>
      <div className="f-icon"><Icon size={20} /></div>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  );
}

function PlanCard({ plan }) {
  const ref = useReveal();
  return (
    <article className={'price-card reveal' + (plan.pro ? ' pro' : '')} ref={ref}>
      <div className="price-name">{plan.name}</div>
      <div className="price num">
        {plan.price} {plan.suffix && <small>{plan.suffix}</small>}
      </div>
      <ul className="price-list">
        {plan.items.map(item => (
          <li key={item}><Check size={16} />{item}</li>
        ))}
      </ul>
      <a className={'btn btn-block ' + plan.ctaClass} href="#/dashboard">{plan.cta}</a>
    </article>
  );
}

export default function Landing() {
  return (
    <>
      <Navbar current="" links={LINKS} />
      <main>
        <section className="wrap hero">
          <div className="hero-copy">
            <span className="eyebrow">Untuk freelancer &amp; vendor jasa</span>
            <h1>Tagihan rapi,<br />pelunasan <span className="hl">kejar sendiri</span>.</h1>
            <p className="hero-sub">
              Bikin invoice dalam 30 detik, kirim link publik berisi QRIS dan PDF, lalu biarkan
              Lunasin mengingatkan klien yang belum melunasi lewat WhatsApp.
            </p>
            <div className="hero-cta">
              <a className="btn btn-accent" href="#/dashboard">Buat invoice pertama</a>
              <a className="btn btn-ghost" href="#fitur">Lihat cara kerjanya</a>
            </div>
            <div className="hero-stats">
              <div><div className="k num">30 dtk</div><div className="v">invoice siap kirim</div></div>
              <div><div className="k num">1 klik</div><div className="v">reminder WhatsApp</div></div>
              <div><div className="k num">5 gratis</div><div className="v">invoice per bulan</div></div>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-invoice back" />
            <div className="hero-invoice">
              <div className="inv-top">
                <div>
                  <div className="inv-title">Invoice</div>
                  <div className="inv-no">INV-1008</div>
                </div>
                <span className="status status-dp">DP</span>
              </div>
              <div className="inv-row"><span>Dinda &amp; Arga - Prewedding</span><span className="num">Rp 5.350.000</span></div>
              <div className="inv-row"><span>Sudah dibayar</span><span className="num" style={{ color: 'var(--ok)' }}>- Rp 2.000.000</span></div>
              <div className="inv-row"><span>Jatuh tempo</span><span className="num">9 Jan 2027</span></div>
              <div className="inv-total"><span>Sisa tagihan</span><span className="num">Rp 3.350.000</span></div>
              <div className="stamp dp">DP</div>
            </div>
          </div>
        </section>

        <VisualStrip />

        <Steps />

        <section className="section" id="fitur">
          <div className="wrap">
            <span className="eyebrow">Kenapa Lunasin</span>
            <h2 style={{ maxWidth: '22ch' }}>Dibuat untuk yang jualan jasa, bukan yang punya tim finance.</h2>
            <p className="muted" style={{ marginTop: 10, maxWidth: '56ch' }}>
              Menggantikan Canva dan Excel ribet: satu alur dari bikin tagihan, menagih sopan,
              sampai tahu berapa yang udah masuk.
            </p>
            <div className="features" style={{ marginTop: 28 }}>
              {FEATURES.map(f => <Feature key={f.title} {...f} />)}
            </div>
          </div>
        </section>

        <section className="section" id="harga">
          <div className="wrap">
            <span className="eyebrow">Harga sederhana</span>
            <h2>Mulai gratis, naik saat mulai ramai.</h2>
            <div className="pricing" style={{ marginTop: 26 }}>
              {PLANS.map(p => <PlanCard key={p.name} plan={p} />)}
            </div>
          </div>
        </section>
      </main>
      <footer style={{ borderTop: '1px solid var(--rule)', padding: '28px 0' }}>
        <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="small muted">Lunasin - invoice &amp; tagihan untuk vendor jasa. Demo lokal.</span>
          <a className="btn btn-soft btn-sm" href="#/dashboard">Buka Dashboard</a>
        </div>
      </footer>
    </>
  );
}
