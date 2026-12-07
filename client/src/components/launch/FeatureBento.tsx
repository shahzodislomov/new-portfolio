import { useI18n } from "@/i18n";
import { IMG } from "@/lib/assets";
import { cn } from "@/lib/utils";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

/** Motion: counts a number up once it scrolls into view. Writes to the DOM, not React state. */
function CountUp({ to }: { to: number }) {
  const { formatNumber: format } = useI18n();
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;
    // After the first count, a locale change only reformats the final value.
    if (reduce || done.current) {
      node.textContent = format(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.8,
      ease,
      onUpdate: value => {
        node.textContent = format(value);
      },
      onComplete: () => {
        done.current = true;
      },
    });
    return () => {
      controls.stop();
      done.current = true;
    };
  }, [inView, reduce, to, format]);
  return <span ref={ref}>{format(0)}</span>;
}

/** Pointer spotlight border: motion values drive a radial gradient without re-rendering. */
function SpotlightCard({ className, children }: { className?: string; children: React.ReactNode }) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const glow = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgba(255,90,31,0.55), transparent 70%)`;
  const fill = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, rgba(255,90,31,0.10), transparent 70%)`;
  return (
    <div
      onPointerMove={e => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        x.set(-200);
        y.set(-200);
      }}
      className={cn("group relative overflow-hidden rounded-[20px] bg-line p-px", className)}
    >
      <motion.div className="absolute inset-0" style={{ background: glow }} />
      <div className="relative h-full rounded-[19px] bg-panel">
        <motion.div className="absolute inset-0 rounded-[19px]" style={{ background: fill }} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}

const LOOKS = [
  { id: "natural", filter: "saturate(1) contrast(1) sepia(0) grayscale(0) brightness(1)" },
  { id: "mono", filter: "saturate(0) contrast(1.25) sepia(0) grayscale(1) brightness(0.95)" },
  { id: "ember", filter: "saturate(1.35) contrast(1.1) sepia(0.35) grayscale(0) brightness(1.02)" },
] as const;

function FilmLooks() {
  const { m } = useI18n();
  const [look, setLook] = useState<(typeof LOOKS)[number]>(LOOKS[0]);
  return (
    <div className="relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-[20px] bg-panel">
      <motion.img
        src={IMG.mountain}
        alt={m.features.looksAlt}
        className="absolute inset-0 h-full w-full object-cover"
        animate={{ filter: look.filter }}
        transition={{ duration: 0.8, ease }}
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      <div className="relative mt-auto p-6 md:p-8">
        <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-bone">
          {m.features.looksTitle}
        </h3>
        <p className="mt-2 max-w-[40ch] text-[15px] text-dim">{m.features.looksBody}</p>
        <div role="tablist" aria-label={m.features.looksLabel} className="mt-5 inline-flex rounded-full border border-white/15 bg-ink/60 p-1 backdrop-blur">
          {LOOKS.map(item => (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={look.id === item.id}
              onClick={() => setLook(item)}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors",
                look.id === item.id ? "text-ink" : "text-dim hover:text-bone",
              )}
            >
              {look.id === item.id && (
                <motion.span
                  layoutId="look-pill"
                  className="absolute inset-0 rounded-full bg-bone"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{m.features.looks[item.id]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Tilt card: pointer position maps to a spring-smoothed 3D rotation. */
function TiltPortrait() {
  const { m } = useI18n();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 150, damping: 18 });
  const reduce = useReducedMotion();
  return (
    <div className="h-full [perspective:1100px]">
      <motion.div
        onPointerMove={e => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX: rx, rotateY: ry }}
        className="relative h-full min-h-[340px] overflow-hidden rounded-[20px] bg-panel"
      >
        <img
          src={IMG.portrait}
          alt={m.features.portraitAlt}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
          <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-bone">{m.features.portraitTitle}</h3>
          <p className="mt-2 max-w-[36ch] text-[15px] text-dim">{m.features.portraitBody}</p>
        </div>
      </motion.div>
    </div>
  );
}

export function FeatureBento() {
  const { m } = useI18n();
  const reduce = useReducedMotion();
  const cell = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 40, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease } },
  };

  return (
    <section id="features" className="relative bg-ink py-24 md:py-36">
      <div className="shell">
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, ease }}
          className="max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.75rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone"
        >
          {m.features.title}
        </motion.h2>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          transition={{ staggerChildren: 0.09 }}
          className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-6 md:grid-rows-[minmax(260px,auto)_minmax(260px,auto)_minmax(360px,auto)]"
        >
          <motion.article variants={cell} className="relative min-h-[420px] overflow-hidden rounded-[20px] bg-panel md:col-span-4 md:row-span-2">
            <img
              src={IMG.cyclist}
              alt={m.features.shutterAlt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-ink via-ink/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <p className="font-mono text-[clamp(3rem,8vw,6.5rem)] font-medium leading-none tracking-[-0.05em] text-bone">
                1/<CountUp to={32000} />
              </p>
              <p className="mt-3 max-w-[38ch] text-[16px] text-dim">
                {m.features.shutterBody}
              </p>
            </div>
          </motion.article>

          <motion.div variants={cell} className="md:col-span-2">
            <SpotlightCard className="h-full min-h-[240px]">
              <div className="flex h-full flex-col justify-between p-6 md:p-8">
                <p className="font-mono text-[44px] font-medium leading-none tracking-[-0.04em] text-signal">IP54</p>
                <div>
                  <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-bone">{m.features.sealTitle}</h3>
                  <p className="mt-1.5 text-[14px] text-dim">{m.features.sealBody}</p>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.article variants={cell} className="flex min-h-[240px] flex-col justify-between rounded-[20px] bg-gradient-to-br from-signal to-[#c2380b] p-6 text-ink md:col-span-2 md:p-8">
            <p className="font-mono text-[52px] font-medium leading-none tracking-[-0.05em]">
              <CountUp to={740} />
            </p>
            <div>
              <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{m.features.batteryTitle}</h3>
              <p className="mt-1.5 text-[14px] text-ink/75">{m.features.batteryBody}</p>
            </div>
          </motion.article>

          <motion.div variants={cell} className="md:col-span-3">
            <FilmLooks />
          </motion.div>
          <motion.div variants={cell} className="md:col-span-3">
            <TiltPortrait />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
