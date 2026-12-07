import { cn } from "@/lib/utils";

/** Corvid mark: a lens ring with an offset signal dot (shutter). Simple geometric mark. */
export function CorvidMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="25.5" cy="6.5" r="3.5" fill="#ff5a1f" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-bone", className)}>
      <CorvidMark />
      <span className="text-[17px] font-semibold tracking-[-0.03em]">
        corvid<span className="text-signal">.</span>
      </span>
    </span>
  );
}
