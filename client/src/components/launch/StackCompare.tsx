import { useI18n } from "@/i18n";
import type { Messages } from "@/i18n/messages/en";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

type LibId = keyof Messages["stack"]["libs"];

// Language-neutral facts. npm weekly downloads and GitHub stars collected 2026-10-20 (UTC+8).
// Role, strengths, tradeoffs and license wording come from the locale catalog.
const LIBS: { id: LibId; name: string; downloads: string; stars: string; onPage: boolean }[] = [
  { id: "motion", name: "Motion", downloads: "31.0M", stars: "34.4k", onPage: true },
  { id: "gsap", name: "GSAP", downloads: "3.7M", stars: "29.5k", onPage: true },
  { id: "anime", name: "Anime.js", downloads: "0.6M", stars: "73.7k", onPage: true },
  { id: "lenis", name: "Lenis", downloads: "1.1M", stars: "16.7k", onPage: true },
  { id: "three", name: "Three.js + R3F", downloads: "14.1M", stars: "116.7k", onPage: true },
  { id: "spring", name: "React Spring", downloads: "3.0M", stars: "29.2k", onPage: false },
  { id: "lottie", name: "Lottie", downloads: "4.3M", stars: "32.3k", onPage: false },
  { id: "rive", name: "Rive", downloads: "0.7M", stars: "1.0k", onPage: false },
];

export function StackCompare() {
  const { m } = useI18n();
  const s = m.stack;
  const [activeId, setActiveId] = useState<LibId>(LIBS[0].id);
  const reduce = useReducedMotion();
  const active = LIBS.find(l => l.id === activeId)!;
  const copy = s.libs[active.id];

  return (
    <section id="stack" className="relative bg-ink py-24 md:py-36">
      <div className="shell">
        <h2 className="max-w-[18ch] text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone">
          {s.title}
        </h2>
        <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-dim">{s.body}</p>

        <div className="mt-14 grid gap-4 md:grid-cols-[minmax(240px,320px)_1fr]">
          <div
            role="tablist"
            aria-label={s.listLabel}
            className="flex snap-x gap-1 overflow-x-auto pb-2 [scrollbar-width:none] md:flex-col md:overflow-visible md:pb-0"
          >
            {LIBS.map(lib => (
              <button
                key={lib.id}
                role="tab"
                type="button"
                aria-selected={lib.id === activeId}
                onClick={() => setActiveId(lib.id)}
                className={cn(
                  "relative shrink-0 snap-start rounded-2xl px-4 py-3 text-left transition-colors",
                  lib.id === activeId ? "text-bone" : "text-dim hover:text-bone",
                )}
              >
                {lib.id === activeId && (
                  <motion.span
                    layoutId="stack-active"
                    className="absolute inset-0 rounded-2xl border border-line bg-panel"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="relative flex items-center justify-between gap-6">
                  <span className="text-[16px] font-medium">{lib.name}</span>
                  <span className="hidden text-right font-mono text-[11px] text-dim md:inline">{s.libs[lib.id].role}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="relative min-h-[380px] overflow-hidden rounded-[20px] border border-line bg-panel p-6 md:p-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[34px] font-semibold tracking-[-0.04em] text-bone">{active.name}</h3>
                  {active.onPage && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-signal-soft px-2.5 py-1 text-[12px] font-medium text-signal">
                      <Check size={12} weight="bold" />
                      {s.onPage}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[13px] text-dim">{copy.role}</p>

                <div className="mt-8 grid gap-8 md:grid-cols-2">
                  <div>
                    <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-signal">{s.bestForLabel}</p>
                    <p className="mt-3 text-[16px] leading-relaxed text-bone/90">{copy.bestFor}</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-dim">{s.tradeoffLabel}</p>
                    <p className="mt-3 text-[16px] leading-relaxed text-bone/90">{copy.tradeoff}</p>
                  </div>
                </div>

                <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
                  <div>
                    <dt className="text-[12px] text-dim">{s.downloadsLabel}</dt>
                    <dd className="mt-1 font-mono text-[22px] text-bone">{active.downloads}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-dim">{s.starsLabel}</dt>
                    <dd className="mt-1 font-mono text-[22px] text-bone">{active.stars}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-dim">{s.licenseLabel}</dt>
                    <dd className="mt-1 text-[15px] text-bone">{copy.license}</dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <p className="mt-5 text-[12px] text-dim">{s.footnote}</p>
      </div>
    </section>
  );
}
