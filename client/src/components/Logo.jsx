/**
 * Logo SuaraSiswa — lambang buatan sendiri:
 * kotak membulat berisi balon ucapan dengan tiga batang level suara.
 */
export default function Logo({ size = 36, theme = 'dark', withText = true, className = '' }) {
  const tileFill = theme === 'dark' ? '#0F2342' : '#FFFFFF';
  const bubble = theme === 'dark' ? '#FFFFFF' : '#0F2342';
  const bar1 = theme === 'dark' ? '#0F2342' : '#FFFFFF';
  const textClass = theme === 'dark' ? 'text-navy' : 'text-white';

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        role="img"
        aria-label="Logo SuaraSiswa"
        className="shrink-0 drop-shadow-sm"
      >
        <rect width="40" height="40" rx="11" fill={tileFill} />
        <path
          d="M11 13.5A2.5 2.5 0 0 1 13.5 11h13A2.5 2.5 0 0 1 29 13.5v9a2.5 2.5 0 0 1-2.5 2.5H19l-5.4 4.2A1 1 0 0 1 12 28.5V25h-.5A2.5 2.5 0 0 1 11 22.5z"
          fill={bubble}
        />
        <rect x="15" y="16" width="2.6" height="7" rx="1.3" fill={bar1} />
        <rect x="19" y="13.5" width="2.6" height="9.5" rx="1.3" fill="#3B6EA8" />
        <rect x="23" y="17.5" width="2.6" height="5.5" rx="1.3" fill={theme === 'dark' ? '#6A9BC3' : '#6A9BC3'} />
      </svg>
      {withText && (
        <span className={`flex flex-col leading-none ${textClass}`}>
          <span className="text-lg font-extrabold tracking-tight">SuaraSiswa</span>
          <span className="text-[11px] font-medium opacity-70">Sistem Pengaduan Sekolah</span>
        </span>
      )}
    </span>
  );
}
