# DESIGN.md — Lunasin

- **Type:** App (task-first density) + landing pendek.
- **Idea:** "Buku tagihan kaca": lembar ledger kertas dengan panel frosted glass, cap status, dan aksen oranye; lolos Swap Test karena terasa seperti buku kas freelancer, bukan dashboard SaaS generik.
- **Palette (3 peran):** canvas kertas `#F5EFE3` + mesh tipis oranye/hijau/emas, ink `#1E1A14`, accent `#E4551F`. Semantik status: lunas `#2F7A4D`, dp `#B07714`, telat `#C0392B` (fungsional).
- **Typography:** Display `Bricolage Grotesque`, body `Manrope`, angka/mono `JetBrains Mono` (tabular-nums).
- **Layout:** Asimetris: hero kiri teks besar, kanan invoice miring + chip mengambang; bento fitur 6 kolom; dashboard ledger + rail 320px; navbar 64px + drawer < 768px.
- **Motion:** `cubic-bezier(0.22, 1, 0.36, 1)`, stagger 40–80ms, hanya `transform`/`opacity`; marquee translateX; chip statis (tanpa idle wobble).
- **Never:** purple glow, gradient text, sparkles, `transition-all`, linear tween UI, fake "10.000+ pengguna", copy "Oops!", backdrop-filter bertumpuk di grid kartu yang scroll.
