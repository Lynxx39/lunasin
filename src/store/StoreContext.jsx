import { createContext, useContext, useMemo, useState } from 'react';
import { loadData, saveData, resetData } from '../lib/engine.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(loadData);

  const value = useMemo(() => {
    const update = next => { setData(next); saveData(next); };
    return {
      profile: data.profile,
      invoices: data.invoices,
      updateInvoices(invoices) { update({ ...data, invoices }); },
      updateProfile(profile) { update({ ...data, profile }); },
      resetAll() { setData(resetData()); },
    };
  }, [data]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
