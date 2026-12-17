import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar({ current, links }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="brand-mark">L</span>Lun<em>asin</em>
        </a>
        <nav className="topnav" aria-label="Navigasi utama">
          {links.map(l => (
            <a key={l.href} href={l.href} aria-current={current === l.href ? 'page' : undefined}>{l.label}</a>
          ))}
        </nav>
        <div className="topbar-actions">
          <a className="btn btn-primary btn-sm" href={links.ctaHref}>Buat Invoice</a>
          <button
            className="btn btn-ghost btn-icon menu-btn"
            type="button"
            aria-label={open ? 'Tutup menu' : 'Menu'}
            aria-expanded={open}
            aria-controls="drawer"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <div className={'drawer' + (open ? ' open' : '')} id="drawer">
        {links.map(l => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
        ))}
        <div className="drawer-cta">
          <a className="btn btn-ghost btn-block" href={links.ctaHref} onClick={() => setOpen(false)}>Buat Invoice</a>
        </div>
      </div>
    </>
  );
}
