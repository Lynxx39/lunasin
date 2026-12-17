export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const STORAGE_KEY = 'lunasin:v2';

export const DEFAULT_PROFILE = {
  business: 'Ruang Cahaya Studio',
  owner: 'Nadia Puspita',
  role: 'Fotografer & Videografer',
  wa: '6281234567890',
  email: 'halo@ruangcahaya.id',
  address: 'Jl. Cempaka Putih No. 12, Bandung',
  city: 'Bandung',
  bankName: 'BCA',
  bankAccountName: 'Nadia Puspita',
  bankNumber: '1234567890',
  template: 'Halo Kak {nama}, semoga hari Anda menyenangkan. Saya ingin mengingatkan invoice {invoice} sebesar {jumlah} yang jatuh tempo {jatuh_tempo}. Rincian dan pembayaran bisa dicek di {link}. Jika sudah transfer, mohon abaikan pesan ini. Terima kasih banyak. - {pengirim}',
};

export const STATUS_LABEL = { lunas: 'Lunas', dp: 'DP', belum: 'Belum Lunas', telat: 'Telat' };

export function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function fmtDate(iso) {
  if (!iso) return '-';
  const p = iso.split('-');
  return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] + ' ' + p[0];
}

export function monthKey(iso) {
  return iso.slice(0, 7);
}

export function rupiah(n) {
  n = Math.round(Number(n) || 0);
  return 'Rp ' + n.toLocaleString('id-ID');
}

export function parseMoney(v) {
  if (typeof v === 'number') return Math.max(0, Math.round(v));
  return Math.max(0, Math.round(Number(String(v).replace(/[^\d]/g, '')) || 0));
}

const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

export function terbilang(n) {
  n = Math.floor(Number(n) || 0);
  if (n <= 0) return 'nol';
  if (n < 12) return SATUAN[n];
  if (n < 20) return terbilang(n - 10) + ' belas';
  if (n < 100) return terbilang(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + terbilang(n % 10) : '');
  if (n < 200) return 'seratus' + (n % 100 ? ' ' + terbilang(n % 100) : '');
  if (n < 1000) return terbilang(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + terbilang(n % 100) : '');
  if (n < 2000) return 'seribu' + (n % 1000 ? ' ' + terbilang(n % 1000) : '');
  if (n < 1e6) return terbilang(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + terbilang(n % 1000) : '');
  if (n < 1e9) return terbilang(Math.floor(n / 1e6)) + ' juta' + (n % 1e6 ? ' ' + terbilang(n % 1e6) : '');
  if (n < 1e12) return terbilang(Math.floor(n / 1e9)) + ' miliar' + (n % 1e9 ? ' ' + terbilang(n % 1e9) : '');
  return terbilang(Math.floor(n / 1e12)) + ' triliun' + (n % 1e12 ? ' ' + terbilang(n % 1e12) : '');
}

export function totals(inv) {
  const subtotal = (inv.items || []).reduce((s, it) => s + parseMoney(it.qty) * parseMoney(it.price), 0);
  const discount = parseMoney(inv.discount);
  const tax = Math.round((subtotal - discount) * (Number(inv.taxPct) || 0) / 100);
  const total = Math.max(0, subtotal - discount + tax);
  const extra = (Array.isArray(inv.payments) ? inv.payments : []).reduce((s, p) => s + parseMoney(p.amount), 0);
  const paid = Math.min(parseMoney(inv.dp) + extra, total);
  return { subtotal, discount, tax, total, paid, due: Math.max(0, total - paid) };
}

export function paymentList(inv) {
  const rows = [];
  if (parseMoney(inv.dp) > 0) {
    rows.push({ id: 'dp-awal', date: inv.issued, amount: parseMoney(inv.dp), method: 'DP awal', note: 'Dibayar saat invoice dibuat' });
  }
  (Array.isArray(inv.payments) ? inv.payments : []).forEach(p => rows.push(p));
  return rows.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
}

export function statusOf(inv) {
  const t = totals(inv);
  if (t.total > 0 && t.paid >= t.total) return 'lunas';
  if (inv.due && inv.due < todayISO()) return 'telat';
  if (t.paid > 0) return 'dp';
  return 'belum';
}

export function clientName(inv) {
  return (inv.client && (inv.client.name || inv.client.company)) || 'Klien';
}

export function describe(inv) {
  const first = (inv.items && inv.items[0] && inv.items[0].name) || 'Jasa';
  return inv.items && inv.items.length > 1 ? first + ' +' + (inv.items.length - 1) + ' lain' : first;
}

export function lastNMonths(n) {
  const out = [];
  const d = new Date();
  d.setDate(1);
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ key: m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0'), label: MONTHS[m.getMonth()] });
  }
  return out;
}

export function revenueByMonth(invoices, n) {
  const months = lastNMonths(n || 6);
  return months.map(m => {
    const value = invoices
      .filter(i => monthKey(i.issued) === m.key)
      .reduce((s, i) => { const t = totals(i); return s + Math.min(t.paid, t.total); }, 0);
    return { label: m.label, key: m.key, value };
  });
}

export function nextInvoiceId(invoices) {
  const nums = invoices.map(i => Number(String(i.id).replace(/\D/g, '')) || 0);
  return 'INV-' + (Math.max(1000, ...nums) + 1);
}

function publicProfile(profile) {
  const { template: _template, ...rest } = profile;
  return rest;
}

export function b64urlEncode(str) {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return decodeURIComponent(escape(atob(str)));
}

export function publicUrl(inv, profile) {
  const payload = { i: inv, p: publicProfile(profile) };
  const base = location.href.split('?')[0].split('#')[0];
  return base + '#i=' + b64urlEncode(JSON.stringify(payload));
}

export function readPublicPayload(hash) {
  const m = (hash || '').match(/#i=([^&]+)/);
  if (!m) return null;
  try { return JSON.parse(b64urlDecode(m[1])); } catch { return null; }
}

export function waMessage(inv, profile, kind) {
  const t = totals(inv);
  const st = kind || statusOf(inv);
  const link = publicUrl(inv, profile);
  const first = (inv.items && inv.items[0] && inv.items[0].name) || 'pekerjaan';
  let text;
  if (st === 'lunas') {
    text = 'Halo Kak ' + clientName(inv) + ', terima kasih banyak pembayarannya untuk invoice ' + inv.id + '. Sudah kami terima dengan baik. Senang bisa bekerja sama dengan Anda. - ' + profile.owner;
  } else if (st === 'telat') {
    text = 'Halo Kak ' + clientName(inv) + ', mohon maaf mengganggu waktunya. Invoice ' + inv.id + ' (' + first + ') sebesar ' + rupiah(t.due) + ' sudah lewat jatuh tempo pada ' + fmtDate(inv.due) + '. Mohon dibantu pelunasannya ya Kak. Rincian pembayaran ada di ' + link + '. Terima kasih banyak. - ' + profile.owner;
  } else {
    text = (profile.template || DEFAULT_PROFILE.template)
      .replace(/\{nama\}/g, clientName(inv))
      .replace(/\{invoice\}/g, inv.id)
      .replace(/\{jumlah\}/g, rupiah(t.due))
      .replace(/\{jatuh_tempo\}/g, fmtDate(inv.due))
      .replace(/\{link\}/g, link)
      .replace(/\{pengirim\}/g, profile.owner);
  }
  const num = String(inv.client && inv.client.wa || '').replace(/[^\d]/g, '').replace(/^0/, '62');
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
}

function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(id, value) {
  return id + String(value.length).padStart(2, '0') + value;
}

export function qrisPayload(amount, merchantName, city) {
  let p = '';
  p += tlv('00', '01');
  p += tlv('01', '12');
  p += tlv('26', tlv('00', 'ID.CO.QRIS.WWW') + tlv('01', '936000000000000000') + tlv('02', 'DEMO0000000001') + tlv('03', 'UMI'));
  p += tlv('52', '5812');
  p += tlv('53', '360');
  p += tlv('54', String(Math.round(amount)));
  p += tlv('58', 'ID');
  p += tlv('59', merchantName.slice(0, 25));
  p += tlv('60', (city || 'Jakarta').slice(0, 15));
  p += tlv('61', '40115');
  p += tlv('62', tlv('05', 'DEMO01') + tlv('07', 'DEMO'));
  p += '6304';
  return p + crc16(p);
}

export function seedInvoices() {
  const t = todayISO();
  const mk = (n, daysAgo, dueIn, client, items, dp, note) => ({
    id: 'INV-' + String(1000 + n),
    client,
    issued: addDays(t, -daysAgo),
    due: addDays(t, dueIn),
    items,
    dp,
    taxPct: 0,
    discount: 0,
    note: note || '',
    createdAt: Date.now() - daysAgo * 86400000,
  });
  return [
    mk(7, 2, 12, { name: 'Dinda & Arga', company: 'Wedding', wa: '6285712345678', email: 'dinda@mail.com', address: 'Bandung' },
      [{ name: 'Paket foto prewedding', qty: 1, price: 4500000 }, { name: 'Cetak album 20 halaman', qty: 1, price: 850000 }], 2000000, 'DP 2 juta sudah masuk via transfer.'),
    mk(6, 5, 9, { name: 'Kopi Bubur', company: 'CV Kopi Bubur', wa: '6281298765432', email: 'finance@kopibubur.id', address: 'Jakarta Selatan' },
      [{ name: 'Foto menu 24 varian', qty: 24, price: 75000 }], 0),
    mk(5, 9, -2, { name: 'Toko Tenun Nakula', company: 'Tenun Nakula', wa: '6282211223344', email: 'nakula@mail.id', address: 'Solo' },
      [{ name: 'Video profil toko', qty: 1, price: 3200000 }, { name: 'Editing & color grading', qty: 1, price: 600000 }], 1000000, 'Sudah ditagih sekali lewat WA.'),
    mk(4, 16, -9, { name: 'Bu Sari Katering', company: 'Katering Sari', wa: '6281919191919', email: 'sari@mail.com', address: 'Bogor' },
      [{ name: 'Foto produk katalog', qty: 12, price: 60000 }], 0),
    mk(3, 24, -20, { name: 'PT Sinar Abadi', company: 'PT Sinar Abadi', wa: '6281313131313', email: 'proc@sinar.co.id', address: 'Jakarta Pusat' },
      [{ name: 'Foto interior kantor', qty: 1, price: 5400000 }], 5400000),
    mk(2, 38, -34, { name: 'Kedai Roti Manis', company: 'Roti Manis', wa: '6281414141414', email: 'halo@rotimanis.id', address: 'Semarang' },
      [{ name: 'Konten reels 4 video', qty: 4, price: 550000 }], 1100000),
    mk(1, 52, -48, { name: 'Andini', company: 'Personal', wa: '6281555666777', email: 'andini@mail.com', address: 'Surabaya' },
      [{ name: 'Sesi foto keluarga', qty: 1, price: 1200000 }], 1200000),
  ];
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.invoices)) {
        data.profile = Object.assign({}, DEFAULT_PROFILE, data.profile || {});
        return data;
      }
      console.warn('[Lunasin] Data tersimpan tidak valid, membuat ulang.');
    }
  } catch (err) {
    console.warn('[Lunasin] Gagal membaca penyimpanan lokal:', err);
  }
  const fresh = { profile: Object.assign({}, DEFAULT_PROFILE), invoices: seedInvoices() };
  saveData(fresh);
  return fresh;
}

export function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (err) { console.error('[Lunasin] Gagal menyimpan ke penyimpanan lokal:', err); }
}

export function resetData() {
  try { localStorage.removeItem(STORAGE_KEY); }
  catch (err) { console.warn('[Lunasin] Gagal menghapus data lokal:', err); }
  return loadData();
}
