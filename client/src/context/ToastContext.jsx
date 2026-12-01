import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const GAYA = {
  sukses: { icon: CheckCircle2, kelas: 'border-emerald-200 bg-white text-emerald-700' },
  gagal: { icon: AlertTriangle, kelas: 'border-red-200 bg-white text-red-700' },
  info: { icon: Info, kelas: 'border-blue-200 bg-white text-blue-700' },
};

export function ToastProvider({ children }) {
  const [daftar, setDaftar] = useState([]);
  const counter = useRef(0);

  const hapus = useCallback((id) => {
    setDaftar((state) => state.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (pesan, jenis = 'sukses') => {
      counter.current += 1;
      const id = counter.current;
      setDaftar((state) => [...state.slice(-3), { id, pesan, jenis }]);
      window.setTimeout(() => hapus(id), 4200);
    },
    [hapus]
  );

  const nilai = useMemo(
    () => ({
      toast,
      sukses: (p) => toast(p, 'sukses'),
      gagal: (p) => toast(p, 'gagal'),
      info: (p) => toast(p, 'info'),
    }),
    [toast]
  );

  return (
    <ToastContext.Provider value={nilai}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-3 px-4 sm:inset-x-auto sm:right-5 sm:items-end">
        <AnimatePresence initial={false}>
          {daftar.map((t) => {
            const gaya = GAYA[t.jenis] || GAYA.info;
            const Icon = gaya.icon;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-lift ${gaya.kelas}`}
                role="status"
              >
                <Icon size={20} className="mt-0.5 shrink-0" />
                <p className="flex-1 text-sm font-medium leading-relaxed text-navy">{t.pesan}</p>
                <button
                  type="button"
                  onClick={() => hapus(t.id)}
                  className="rounded-lg p-1 text-navy/40 transition hover:bg-navy/5 hover:text-navy"
                  aria-label="Tutup notifikasi"
                >
                  <X size={16} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}
