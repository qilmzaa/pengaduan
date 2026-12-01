import { motion } from 'framer-motion';
import { statusInfo } from '../../utils/status';

/** Kartu statistik ringkas dengan tata letak vertikal agar tetap rapi di layar sempit. */
export function StatCard({ label, nilai, ikon: Icon, warna = 'navy', keterangan, index = 0 }) {
  const tema = {
    navy: { kartu: 'bg-navy text-white', ikon: 'bg-white/15 text-white', label: 'text-white/70', ket: 'text-white/55' },
    blue: { kartu: 'bg-accent text-white', ikon: 'bg-white/20 text-white', label: 'text-white/80', ket: 'text-white/60' },
    amber: { kartu: 'bg-amber-500 text-white', ikon: 'bg-white/20 text-white', label: 'text-white/90', ket: 'text-white/70' },
    green: { kartu: 'bg-emerald-500 text-white', ikon: 'bg-white/20 text-white', label: 'text-white/90', ket: 'text-white/70' },
    red: { kartu: 'bg-red-500 text-white', ikon: 'bg-white/20 text-white', label: 'text-white/90', ket: 'text-white/70' },
    light: { kartu: 'bg-white text-navy ring-1 ring-navy/10', ikon: 'bg-navy-50 text-accent', label: 'text-navy/50', ket: 'text-navy/45' },
  }[warna] || null;

  const gaya = tema || {
    kartu: 'bg-navy text-white',
    ikon: 'bg-white/15 text-white',
    label: 'text-white/70',
    ket: 'text-white/55',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07 }}
      className={`flex h-full flex-col rounded-2xl p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift ${gaya.kartu}`}
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${gaya.ikon}`}>
        {Icon && <Icon size={19} strokeWidth={1.9} />}
      </span>
      <p className="mt-4 text-3xl font-extrabold leading-none tracking-tight">{nilai}</p>
      <p className={`mt-2 text-[11px] font-bold uppercase leading-tight tracking-wider ${gaya.label}`}>
        {label}
      </p>
      {keterangan && (
        <p className={`mt-1 text-[11px] leading-snug ${gaya.ket}`}>{keterangan}</p>
      )}
    </motion.div>
  );
}

/** Batang grafik horizontal sederhana tanpa pustaka grafik. */
export function BarChart({ data, total }) {
  const maks = Math.max(1, ...data.map((d) => d.jumlah));

  if (!data.length) {
    return <p className="py-8 text-center text-sm text-navy/50">Belum ada data untuk ditampilkan.</p>;
  }

  return (
    <div className="space-y-5">
      {data.map((d, i) => {
        const info = statusInfo(d.status);
        const warnaBatang = d.bar || info.bar;
        const label = d.label || info.label;
        const persen = total > 0 ? Math.round((d.jumlah / total) * 100) : 0;
        const lebar = (d.jumlah / maks) * 100;
        return (
          <div key={d.status || d.label}>
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-semibold text-navy">{label}</span>
              <span className="shrink-0 font-bold text-navy">
                {d.jumlah}{' '}
                {total > 0 && <span className="font-medium text-navy/45">({persen}%)</span>}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-navy/[0.07]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${lebar}%` }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${warnaBatang}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
