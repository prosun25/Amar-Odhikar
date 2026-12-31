export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-teal-500 to-indigo-500 shadow-glow">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v18" />
          <path d="M5 7h14" />
          <path d="M5 7l-3 6a3 3 0 0 0 6 0z" />
          <path d="M19 7l-3 6a3 3 0 0 0 6 0z" />
          <path d="M8 21h8" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block text-[15px] font-extrabold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>Amar Odhikar</span>
        <span className={`block font-bangla text-[11px] ${light ? "text-slate-400" : "text-slate-500"}`}>আমার অধিকার</span>
      </span>
    </span>
  );
}
