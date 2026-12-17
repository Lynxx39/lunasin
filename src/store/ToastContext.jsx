import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CircleCheck, TriangleAlert } from 'lucide-react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback(id => {
    setToasts(list => list.map(t => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 260);
  }, []);

  const toast = useCallback((message, opts = {}) => {
    const id = ++idRef.current;
    setToasts(list => [...list, { id, message, error: !!opts.error }]);
    setTimeout(() => dismiss(id), opts.duration || 2600);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={'toast' + (t.error ? ' err' : '') + (t.leaving ? ' leaving' : '')}>
            {t.error ? <TriangleAlert size={18} /> : <CircleCheck size={18} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
