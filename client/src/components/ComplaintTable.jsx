import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Inbox } from 'lucide-react';
import { StatusBadge, Skeleton, EmptyState } from './ui/primitives.jsx';
import { formatTanggal } from '../utils/status';

/**
 * Tabel pengaduan responsif: baris tabel di layar lebar, kartu di layar sempit.
 */
export default function ComplaintTable({
  items,
  memuat,
  tampilkanPengguna = false,
  prefix = '/siswa/pengaduan',
  kosong,
  aksiKosong,
}) {
  const kolom = tampilkanPengguna
    ? 'md:grid-cols-[165px_minmax(0,1fr)_150px_135px_112px]'
    : 'md:grid-cols-[165px_minmax(0,1fr)_145px_120px]';
  if (memuat) {
    return (
      <div className="divide-y divide-navy/[0.07]">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-wrap items-center gap-4 px-5 py-5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 flex-1 min-w-[140px]" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="ml-auto h-6 w-24 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={Inbox}
        title={kosong?.judul || 'Belum ada pengaduan'}
        description={
          kosong?.pesan ||
          'Belum ada pengaduan yang cocok dengan pencarian atau filter yang kamu pilih.'
        }
        action={aksiKosong}
      />
    );
  }

  return (
    <div>
      {/* Kepala tabel (layar lebar) */}
      <div
        className={`hidden border-b border-navy/10 bg-navy-50/60 px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-navy/50 md:grid ${kolom} md:items-center md:gap-4`}
      >
        <span>Nomor</span>
        <span>Pengaduan</span>
        {tampilkanPengguna && <span>Pelapor</span>}
        <span>Tanggal</span>
        <span className="text-right">Status</span>
      </div>

      <div className="divide-y divide-navy/[0.07]">
        {items.map((row, i) => (
          <motion.div
            key={row.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.4) }}
          >
            <Link
              to={`${prefix}/${row.id}`}
              className={`group block px-5 py-4 transition hover:bg-navy-50/60 md:grid ${kolom} md:items-center md:gap-4`}
            >
              <span className="block text-xs font-bold tracking-wide text-accent md:text-sm">
                {row.nomor_pengaduan}
              </span>

              <span className="mt-2 block min-w-0 md:mt-0">
                <span className="block truncate text-sm font-semibold text-navy group-hover:text-accent">
                  {row.judul}
                </span>
                <span className="mt-1 block truncate text-xs text-navy/50">
                  {row.nama_kategori}
                  {row.nama_pengguna ? ` • ${row.nama_pengguna}` : ''}
                </span>
              </span>

              {tampilkanPengguna && (
                <span className="mt-2 block truncate text-sm text-navy/70 md:mt-0">
                  {row.nama_pengguna}
                </span>
              )}

              <span className="mt-2 block text-xs text-navy/55 md:mt-0">{formatTanggal(row.tanggal)}</span>

              <span className="mt-3 flex items-center justify-between gap-3 md:mt-0 md:justify-end">
                <StatusBadge status={row.status} />
                <ArrowUpRight
                  size={16}
                  className="hidden text-navy/30 transition group-hover:translate-x-0.5 group-hover:text-accent md:block"
                />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
