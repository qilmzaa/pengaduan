import { statusInfo } from '../../utils/status';

export function StatusBadge({ status, size = 'md' }) {
  const info = statusInfo(status);
  const ukuran = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset ${info.badge} ${ukuran}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${info.dot}`} />
      {info.label}
    </span>
  );
}

export function Pill({ children, tone = 'navy' }) {
  const tones = {
    navy: 'bg-navy-50 text-navy ring-navy-100',
    blue: 'bg-blue-50 text-blue-700 ring-blue-100',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function Spinner({ size = 20, className = '' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Memuat"
    />
  );
}

export function ButtonLoading({ label = 'Memuat...' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner size={16} />
      {label}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-400 ring-1 ring-navy-100">
        {Icon ? <Icon size={28} strokeWidth={1.6} /> : null}
      </div>
      <h3 className="text-base font-bold text-navy">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-navy/60">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Baris skeleton untuk tabel/daftar yang sedang dimuat. */
export function TableSkeleton({ baris = 5, kolom = 4 }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: baris }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          {Array.from({ length: kolom }).map((__, j) => (
            <Skeleton
              key={j}
              className={j === 0 ? 'h-5 w-1/4' : j === kolom - 1 ? 'ml-auto h-5 w-20' : 'h-5 w-1/5'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ tinggi = 'h-28' }) {
  return <Skeleton className={`w-full ${tinggi}`} />;
}
