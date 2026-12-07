import { useI18n } from "@/i18n";
import { gsap, useGSAP } from "@/lib/gsap";
import { animate as animeAnimate, createDrawable, spring, createTimeline, stagger as animeStagger } from "animejs";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";

export type Effect = "stagger" | "spring" | "timeline" | "draw";
export type Engine = "gsap" | "motion" | "anime" | "css";

const GRID = 5;
const TILES = Array.from({ length: GRID * GRID }, (_, i) => i);
const CENTER = Math.floor(GRID / 2);
const distFromCenter = (i: number) => Math.hypot((i % GRID) - CENTER, Math.floor(i / GRID) - CENTER);
const WAVE = "M10 90 C 60 10, 110 10, 160 90 S 260 170, 310 90 S 410 10, 460 90";

/** Builds a CSS linear() easing that samples a damped spring, so CSS can overshoot too. */
function springLinear(stiffness = 260, damping = 11, samples = 48) {
  const w = Math.sqrt(stiffness);
  const zeta = damping / (2 * w);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * 1.1;
    const v = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
    pts.push(v.toFixed(3));
  }
  pts[pts.length - 1] = "1";
  return `linear(${pts.join(", ")})`;
}
const CSS_SPRING = springLinear();

/* Shared scene markup. Each engine animates the same classes. */

function Tiles({ tileStyle }: { tileStyle?: (i: number) => React.CSSProperties }) {
  return (
    <div className="grid grid-cols-5 gap-2.5 md:gap-3">
      {TILES.map(i => (
        <div
          key={i}
          className={`pg-tile h-10 w-10 rounded-xl md:h-14 md:w-14 ${i === CENTER * GRID + CENTER ? "bg-signal" : "bg-white/12"}`}
          style={tileStyle?.(i)}
        />
      ))}
    </div>
  );
}

function CardFace() {
  const { m } = useI18n();
  return (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">{m.playground.cardBadge}</p>
      <p className="mt-3 text-[26px] font-semibold tracking-[-0.03em] text-bone">Corvid M1</p>
      <p className="mt-1 text-[14px] text-dim">{m.playground.cardSpec}</p>
    </>
  );
}
const cardClass = "pg-card w-[260px] rounded-[20px] border border-white/10 bg-panel p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]";

function TimelineFrame({ bar, mover, label }: { bar?: React.CSSProperties; mover?: React.CSSProperties; label?: React.CSSProperties }) {
  const { m } = useI18n();
  return (
    <div className="w-[min(420px,80%)]">
      <div className="relative h-4">
        <div className="pg-bar absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 origin-left rounded-full bg-white/20" style={bar} />
        <div className="pg-mover absolute left-0 top-0 h-4 w-[calc(100%-16px)]" style={mover}>
          <div className="h-4 w-4 rounded-full bg-signal shadow-[0_0_24px_rgba(255,90,31,0.8)]" />
        </div>
      </div>
      <p className="pg-label mt-6 text-[22px] font-semibold tracking-[-0.03em] text-bone" style={label}>
        {m.playground.timelineLabel}
      </p>
    </div>
  );
}

function WaveSvg({ pathProps }: { pathProps?: React.SVGProps<SVGPathElement> }) {
  return (
    <svg viewBox="0 0 470 180" className="w-[min(460px,86%)]" aria-hidden="true">
      <path d={WAVE} stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path className="pg-path" d={WAVE} stroke="#ff5a1f" strokeWidth="6" fill="none" strokeLinecap="round" {...pathProps} />
    </svg>
  );
}

function Scene({ effect }: { effect: Effect }) {
  if (effect === "stagger") return <Tiles />;
  if (effect === "spring") return <div className={cardClass}><CardFace /></div>;
  if (effect === "timeline") return <TimelineFrame />;
  return <WaveSvg />;
}

/* GSAP: imperative tweens and timelines. */
function GsapStage({ effect }: { effect: Effect }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (effect === "stagger") {
        gsap.from(".pg-tile", { scale: 0, opacity: 0, duration: 0.7, ease: "back.out(1.7)", stagger: { each: 0.06, grid: [GRID, GRID], from: "center" } });
      } else if (effect === "spring") {
        gsap.from(".pg-card", { y: -140, rotate: -8, opacity: 0, duration: 1.4, ease: "elastic.out(1, 0.45)" });
      } else if (effect === "timeline") {
        gsap.timeline({ defaults: { ease: "power3.out" } })
          .from(".pg-bar", { scaleX: 0, duration: 0.6 })
          .to(".pg-mover", { xPercent: 100, duration: 0.9, ease: "power2.inOut" })
          .from(".pg-label", { y: 16, opacity: 0, duration: 0.5 }, "-=0.2");
      } else {
        gsap.from(".pg-path", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" });
      }
    },
    { scope },
  );
  return <div ref={scope} className="contents"><Scene effect={effect} /></div>;
}

/* Anime.js: one animate() call per target set, timelines for sequences. */
function AnimeStage({ effect }: { effect: Effect }) {
  const scope = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const q = (s: string) => scope.current!.querySelectorAll(s);
    if (effect === "stagger") {
      animeAnimate(q(".pg-tile"), { scale: [0, 1], opacity: [0, 1], duration: 700, ease: "outBack(1.7)", delay: animeStagger(60, { grid: [GRID, GRID], from: "center" }) });
    } else if (effect === "spring") {
      animeAnimate(q(".pg-card"), { translateY: [-140, 0], rotate: [-8, 0], opacity: [0, 1], ease: spring({ stiffness: 260, damping: 11 }) });
    } else if (effect === "timeline") {
      createTimeline({ defaults: { ease: "outCubic" } })
        .add(q(".pg-bar"), { scaleX: [0, 1], duration: 600 })
        .add(q(".pg-mover"), { translateX: ["0%", "100%"], duration: 900, ease: "inOutQuad" })
        .add(q(".pg-label"), { translateY: [16, 0], opacity: [0, 1], duration: 500 }, "-=200");
    } else {
      animeAnimate(createDrawable(q(".pg-path")), { draw: ["0 0", "0 1"], duration: 1600, ease: "inOutQuad" });
    }
  }, [effect]);
  return <div ref={scope} className="contents"><Scene effect={effect} /></div>;
}

/* Motion: declarative initial/animate props on React elements. */
function MotionStage({ effect }: { effect: Effect }) {
  const { m } = useI18n();
  if (effect === "stagger") {
    return (
      <div className="grid grid-cols-5 gap-2.5 md:gap-3">
        {TILES.map(i => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 18, delay: distFromCenter(i) * 0.08 }}
            className={`h-10 w-10 rounded-xl md:h-14 md:w-14 ${i === CENTER * GRID + CENTER ? "bg-signal" : "bg-white/12"}`}
          />
        ))}
      </div>
    );
  }
  if (effect === "spring") {
    return (
      <motion.div
        initial={{ y: -140, rotate: -8, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 11 }}
        className={cardClass}
      >
        <CardFace />
      </motion.div>
    );
  }
  if (effect === "timeline") {
    return (
      <div className="w-[min(420px,80%)]">
        <div className="relative h-4">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
            className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 origin-left rounded-full bg-white/20"
          />
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 0.9, delay: 0.6, ease: [0.45, 0, 0.55, 1] }}
            className="absolute left-0 top-0 h-4 w-[calc(100%-16px)]"
          >
            <div className="h-4 w-4 rounded-full bg-signal shadow-[0_0_24px_rgba(255,90,31,0.8)]" />
          </motion.div>
        </div>
        <motion.p
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.3 }}
          className="mt-6 text-[22px] font-semibold tracking-[-0.03em] text-bone"
        >
          {m.playground.timelineLabel}
        </motion.p>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 470 180" className="w-[min(460px,86%)]" aria-hidden="true">
      <path d={WAVE} stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <motion.path
        d={WAVE}
        stroke="#ff5a1f"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: [0.45, 0, 0.55, 1] }}
      />
    </svg>
  );
}

/* CSS: keyframes plus per-element delays, no JavaScript at runtime. */
function CssStage({ effect }: { effect: Effect }) {
  if (effect === "stagger") {
    return (
      <Tiles
        tileStyle={i => ({
          animation: `pg-pop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both`,
          animationDelay: `${distFromCenter(i) * 0.08}s`,
        })}
      />
    );
  }
  if (effect === "spring") {
    return (
      <div className={cardClass} style={{ animation: `pg-drop 1.3s ${CSS_SPRING} both` }}>
        <CardFace />
      </div>
    );
  }
  if (effect === "timeline") {
    return (
      <TimelineFrame
        bar={{ animation: "pg-grow 0.6s cubic-bezier(0.33, 1, 0.68, 1) both" }}
        mover={{ ["--travel" as string]: "100%", animation: "pg-slide 0.9s cubic-bezier(0.45, 0, 0.55, 1) 0.6s both" }}
        label={{ animation: "pg-fade-up 0.5s ease-out 1.3s both" }}
      />
    );
  }
  return (
    <WaveSvg
      pathProps={{
        pathLength: 1,
        strokeDasharray: 1,
        strokeDashoffset: 1,
        style: { animation: "pg-draw 1.6s cubic-bezier(0.45, 0, 0.55, 1) forwards" },
      }}
    />
  );
}

export function Stage({ engine, effect }: { engine: Engine; effect: Effect }) {
  if (engine === "gsap") return <GsapStage effect={effect} />;
  if (engine === "anime") return <AnimeStage effect={effect} />;
  if (engine === "motion") return <MotionStage effect={effect} />;
  return <CssStage effect={effect} />;
}

export const SNIPPETS: Record<Engine, Record<Effect, string>> = {
  gsap: {
    stagger: `gsap.from(".tile", {
  scale: 0, opacity: 0,
  ease: "back.out(1.7)",
  stagger: { each: 0.06, grid: [5, 5], from: "center" },
});`,
    spring: `gsap.from(".card", {
  y: -140, rotate: -8, opacity: 0,
  duration: 1.4,
  ease: "elastic.out(1, 0.45)",
});`,
    timeline: `gsap.timeline()
  .from(".bar", { scaleX: 0, duration: 0.6 })
  .to(".dot", { xPercent: 100, duration: 0.9 })
  .from(".label", { y: 16, opacity: 0 }, "-=0.2");`,
    draw: `gsap.registerPlugin(DrawSVGPlugin);
gsap.from(".path", {
  drawSVG: "0%", duration: 1.6,
});`,
  },
  motion: {
    stagger: `<motion.div
  initial={{ scale: 0, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  transition={{ type: "spring", delay: dist * 0.08 }}
/>`,
    spring: `<motion.div
  initial={{ y: -140, rotate: -8 }}
  animate={{ y: 0, rotate: 0 }}
  transition={{ type: "spring", stiffness: 260, damping: 11 }}
/>`,
    timeline: `<motion.div animate={{ scaleX: 1 }} />
<motion.div animate={{ x: "100%" }}
  transition={{ delay: 0.6, duration: 0.9 }} />
<motion.p animate={{ opacity: 1 }}
  transition={{ delay: 1.3 }} />`,
    draw: `<motion.path
  d={wave}
  initial={{ pathLength: 0 }}
  animate={{ pathLength: 1 }}
/>`,
  },
  anime: {
    stagger: `animate(".tile", {
  scale: [0, 1], opacity: [0, 1],
  ease: "outBack(1.7)",
  delay: stagger(60, { grid: [5, 5], from: "center" }),
});`,
    spring: `animate(".card", {
  translateY: [-140, 0], rotate: [-8, 0],
  ease: spring({ stiffness: 260, damping: 11 }),
});`,
    timeline: `createTimeline()
  .add(".bar", { scaleX: [0, 1], duration: 600 })
  .add(".dot", { translateX: ["0%", "100%"] })
  .add(".label", { opacity: [0, 1] }, "-=200");`,
    draw: `animate(createDrawable(".path"), {
  draw: ["0 0", "0 1"],
  duration: 1600,
});`,
  },
  css: {
    stagger: `.tile {
  animation: pop 0.7s cubic-bezier(.34,1.56,.64,1) both;
  animation-delay: calc(var(--dist) * 80ms);
}`,
    spring: `.card {
  /* linear() samples a spring curve */
  animation: drop 1.3s linear(0, 0.24, ..., 1) both;
}`,
    timeline: `.bar   { animation: grow 0.6s both; }
.dot   { animation: slide 0.9s 0.6s both; }
.label { animation: fade-up 0.5s 1.3s both; }`,
    draw: `.path {
  stroke-dasharray: 1; stroke-dashoffset: 1;
  animation: draw 1.6s forwards;
}`,
  },
};
