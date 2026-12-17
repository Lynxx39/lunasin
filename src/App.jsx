import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PublicInvoice from './pages/PublicInvoice.jsx';
import Receipt from './pages/Receipt.jsx';
import { useHashRoute } from './lib/hooks.js';

function isPublicInvoice(hash) {
  return /#i=/.test(hash || '');
}

export default function App() {
  const hash = useHashRoute();

  if (isPublicInvoice(hash)) return <PublicInvoice />;
  if ((hash || '').startsWith('#/kuitansi')) return <Receipt />;
  if ((hash || '').startsWith('#/dashboard')) return <Dashboard />;
  return <Landing />;
}
