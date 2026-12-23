import { brand } from "../../brand.config";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal text-[13px] text-white shadow-[0_8px_18px_rgba(31,111,235,.28)]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M5 16.5c2.4-6.8 11.6-6.8 14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="8" r="2.2" fill="currentColor" />
        </svg>
      </span>
      {!compact && <span className="text-[15px] font-bold tracking-tight">{brand.name}</span>}
    </span>
  );
}
