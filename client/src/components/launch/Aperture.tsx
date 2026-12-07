import { useI18n } from "@/i18n";
import { IMG } from "@/lib/assets";
import { prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { animate, createDraggable, spring, stagger, type Draggable } from "animejs";
import { useEffect, useRef, useState } from "react";

const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
const BLADES = 8;
const R_OPEN = 150;

/** Continuous f-number from a fractional stop index (each stop is a factor of sqrt 2). */
const fFromIndex = (i: number) => 1.4 * Math.SQRT2 ** i;
const nearestStop = (f: number) => STOPS.reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a));

/**
 * Anime.js owns this section:
 * - createDraggable moves the dial knob with snapping and a spring release
 * - animate() tweens a proxy object for button presses (spring easing)
 * - stagger() reveals the f-stop scale
 * Blade transforms and image blur are written straight to the DOM on every update.
 */
export function Aperture() {
  const { m } = useI18n();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const blades = useRef<(SVGRectElement | null)[]>([]);
  const photo = useRef<HTMLImageElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const drag = useRef<Draggable | null>(null);
  const [active, setActive] = useState(1.4);

  const step = () => {
    const t = track.current;
    const k = knob.current;
    if (!t || !k) return 1;
    return (t.clientWidth - k.offsetWidth) / (STOPS.length - 1);
  };

  const render = (index: number) => {
    const f = fFromIndex(Math.max(0, Math.min(STOPS.length - 1, index)));
    const r = R_OPEN * (1.4 / f) ** 0.62;
    const twist = 18 + (1 - r / R_OPEN) * 14;
    blades.current.forEach((blade, i) => {
      blade?.setAttribute(
        "transform",
        `rotate(${(360 / BLADES) * i}) translate(0 ${-r}) rotate(${twist}) translate(-270 -420)`,
      );
    });
    const depth = (16 - f) / (16 - 1.4);
    if (photo.current) {
      photo.current.style.filter = `blur(${(depth * 9).toFixed(2)}px) brightness(${(0.55 + depth * 0.5).toFixed(3)})`;
    }
    if (readout.current) readout.current.textContent = `f/${f < 10 ? f.toFixed(1) : Math.round(f)}`;
    const stop = nearestStop(f);
    setActive(prev => (prev === stop ? prev : stop));
  };

  useEffect(() => {
    const reduce = prefersReducedMotion();
    render(0);

    const d = createDraggable(knob.current!, {
      container: track.current!,
      y: false,
      x: { snap: () => STOPS.map((_, i) => i * step()) },
      releaseEase: spring({ stiffness: 220, damping: 18 }),
      cursor: { onHover: "grab", onGrab: "grabbing" },
      onUpdate: self => render(self.x / step()),
    });
    drag.current = d;

    const ticks = root.current!.querySelectorAll(".fstop-tick");
    let revealed = false;
    const io = new IntersectionObserver(
      entries => {
        if (!entries[0].isIntersecting || revealed) return;
        revealed = true;
        if (reduce) return;
        animate(ticks, { opacity: [0, 1], translateY: [10, 0], delay: stagger(45), duration: 700, ease: "outExpo" });
        // Closed iris opens on first view: stop down to f/16, then spring back to f/1.4.
        const proxy = { i: STOPS.length - 1 };
        animate(proxy, {
          i: 0,
          duration: 1800,
          ease: "inOutQuart",
          onUpdate: () => d.setX(proxy.i * step()),
        });
      },
      { threshold: 0.45 },
    );
    io.observe(root.current!);

    return () => {
      io.disconnect();
      d.revert();
      drag.current = null;
    };
    // render/step read refs only; the effect must run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = (index: number) => {
    const d = drag.current;
    if (!d) return;
    if (prefersReducedMotion()) {
      d.setX(index * step());
      return;
    }
    const proxy = { x: d.x };
    animate(proxy, {
      x: index * step(),
      ease: spring({ stiffness: 170, damping: 15 }),
      onUpdate: () => d.setX(proxy.x),
    });
  };

  return (
    <section id="aperture" ref={root} className="relative overflow-hidden bg-stage py-24 md:py-36">
      <div className="shell grid items-center gap-14 md:grid-cols-[1.05fr_1fr] md:gap-20">
        <div className="relative mx-auto aspect-square w-full max-w-[560px]">
          <div className="absolute inset-0 overflow-hidden rounded-full bg-ink shadow-[0_40px_120px_-40px_rgba(255,90,31,0.35)]">
            <img
              ref={photo}
              src={IMG.night}
              alt={m.aperture.imgAlt}
              className="absolute inset-0 h-full w-full scale-110 object-cover"
              loading="lazy"
            />
            <svg viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#26262a" />
                  <stop offset="100%" stopColor="#0d0d0f" />
                </linearGradient>
                <clipPath id="iris-clip">
                  <circle r="196" />
                </clipPath>
              </defs>
              <g clipPath="url(#iris-clip)">
                {Array.from({ length: BLADES }, (_, i) => (
                  <rect
                    key={i}
                    ref={el => {
                      blades.current[i] = el;
                    }}
                    width="540"
                    height="420"
                    fill="url(#blade)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1.4"
                  />
                ))}
              </g>
              <circle r="196" fill="none" stroke="#2a2a2e" strokeWidth="8" />
              <circle r="190" fill="none" stroke="rgba(255,90,31,0.5)" strokeWidth="1" />
            </svg>
          </div>
        </div>

        <div>
          <h2 className="max-w-[12ch] text-[clamp(2.4rem,5vw,4.25rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone">
            {m.aperture.title}
          </h2>
          <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-dim">
            {m.aperture.body}
          </p>

          <p className="mt-10 font-mono text-[64px] font-medium leading-none tracking-[-0.05em] text-signal" aria-live="polite">
            <span ref={readout}>f/1.4</span>
          </p>

          <div className="mt-8">
            <div ref={track} className="relative h-12 rounded-full border border-white/12 bg-ink">
              <div className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-white/15" />
              <button
                ref={knob}
                type="button"
                aria-label={m.aperture.dialLabel}
                className="absolute left-0 top-0 grid h-12 w-12 touch-none place-items-center rounded-full bg-bone shadow-[0_6px_20px_rgba(0,0,0,0.5)]"
              >
                <span className="h-4 w-4 rounded-full border-2 border-ink" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-8 gap-1">
              {STOPS.map((f, i) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-pressed={active === f}
                  className={cn(
                    "fstop-tick rounded-full py-1.5 text-center font-mono text-[12px] transition-colors",
                    active === f ? "bg-signal-soft text-signal" : "text-dim hover:text-bone",
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
