export const STATUS = {
  menunggu: {
    label: 'Menunggu',
    badge: 'bg-amber-100 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
  },
  diproses: {
    label: 'Diproses',
    badge: 'bg-blue-100 text-blue-800 ring-blue-200',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
  },
  selesai: {
    label: 'Selesai',
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
  ditolak: {
    label: 'Ditolak',
    badge: 'bg-red-100 text-red-800 ring-red-200',
    dot: 'bg-red-500',
    bar: 'bg-red-500',
  },
};

export const STATUS_LIST = ['menunggu', 'diproses', 'selesai', 'ditolak'];

export function statusInfo(status) {
  return (
    STATUS[status] || {
      label: status || 'Tidak diketahui',
      badge: 'bg-slate-100 text-slate-700 ring-slate-200',
      dot: 'bg-slate-400',
      bar: 'bg-slate-400',
    }
  );
}

/** "2026-12-01 09:15:00" -> "1 Des 2026, 09.15" */
export function formatTanggal(value) {
  if (!value) return '—';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }) + ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
}

export function formatTanggalPanjang(value) {
  if (!value) return '—';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }) + ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
}
