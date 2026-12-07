import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";
import { SNIPPETS, Stage, type Effect, type Engine } from "./engines";

const EFFECT_IDS: Effect[] = ["stagger", "spring", "timeline", "draw"];

// Engine names are product names and stay untranslated.
const ENGINES: { id: Engine; label: string }[] = [
  { id: "gsap", label: "GSAP" },
  { id: "motion", label: "Motion" },
  { id: "anime", label: "Anime.js" },
  { id: "css", label: "CSS" },
];

function Segmented<T extends string>({
  name,
  items,
  value,
  onChange,
  group,
}: {
  name: string;
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  group: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1 rounded-full border border-line bg-ink p-1">
      {items.map(item => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={value === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "relative flex-1 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
            value === item.id ? "text-ink" : "text-dim hover:text-bone",
          )}
        >
          {value === item.id && (
            <motion.span
              layoutId={`seg-${group}`}
              className="absolute inset-0 rounded-full bg-bone"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          <span className="relative whitespace-nowrap">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Same choreography, four engines. The stage remounts on every change or replay
 * (keyed), so exactly one engine owns the stage at a time.
 */
export function Playground() {
  const { m } = useI18n();
  const p = m.playground;
  const [effect, setEffect] = useState<Effect>("stagger");
  const [engine, setEngine] = useState<Engine>("gsap");
  const [run, setRun] = useState(0);
  const effects = EFFECT_IDS.map(id => ({ id, label: p.effects[id].label }));

  return (
    <section id="playground" className="relative bg-stage py-24 md:py-36">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-5 text-[13px] font-medium uppercase tracking-[0.2em] text-signal">{p.eyebrow}</p>
            <h2 className="max-w-[14ch] text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone">
              {p.title}
            </h2>
          </div>
          <p className="max-w-[40ch] text-[16px] leading-relaxed text-dim">{p.body}</p>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <div className="relative min-h-[380px] overflow-hidden rounded-[20px] border border-line bg-ink md:min-h-[460px]">
            <p className="absolute right-5 top-5 z-10 max-w-[60%] text-right font-mono text-[12px] text-dim">{p.effects[effect].hint}</p>
            <div
              key={`${engine}-${effect}-${run}`}
              className="absolute inset-0 grid place-items-center [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:22px_22px]"
            >
              <Stage engine={engine} effect={effect} />
            </div>
            <button
              type="button"
              onClick={() => setRun(r => r + 1)}
              className="absolute bottom-5 right-5 z-10 inline-flex items-center gap-2 rounded-full bg-signal px-4 py-2 text-[13px] font-semibold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <ArrowCounterClockwise size={15} weight="bold" />
              {p.replay}
            </button>
          </div>

          <div className="flex flex-col gap-6 rounded-[20px] border border-line bg-panel p-5 md:p-7">
            <div>
              <p className="mb-2.5 text-[12px] font-medium text-dim">{p.effectLabel}</p>
              <Segmented name={p.effectLabel} group="effect" items={effects} value={effect} onChange={v => { setEffect(v); setRun(r => r + 1); }} />
            </div>
            <div>
              <p className="mb-2.5 text-[12px] font-medium text-dim">{p.engineLabel}</p>
              <Segmented name={p.engineLabel} group="engine" items={ENGINES} value={engine} onChange={v => { setEngine(v); setRun(r => r + 1); }} />
              <p className="mt-3 text-[14px] leading-relaxed text-dim">{p.engineNotes[engine]}</p>
            </div>
            <div className="mt-auto">
              <p className="mb-2.5 text-[12px] font-medium text-dim">{p.codeLabel}</p>
              <pre className="overflow-x-auto rounded-2xl border border-line bg-ink p-4 font-mono text-[12.5px] leading-relaxed text-bone/90">
                <code>{SNIPPETS[engine][effect]}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
