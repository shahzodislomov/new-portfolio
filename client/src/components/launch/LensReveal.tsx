import { useI18n } from "@/i18n";
import { IMG } from "@/lib/assets";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { useRef } from "react";

// Layout per callout; the copy comes from the locale catalog in the same order.
const CALLOUT_LAYOUT = [
  { pos: "left-[6%] top-[24%]", side: "left" },
  { pos: "right-[6%] top-[24%]", side: "right" },
  { pos: "left-[6%] bottom-[22%]", side: "left" },
  { pos: "right-[6%] bottom-[22%]", side: "right" },
] as const;

/**
 * GSAP ScrollTrigger: the section pins for 220% of the viewport and one scrubbed
 * timeline tells the story. Title out, product in, callout lines draw, then the
 * camera zooms into the lens. Under reduced motion the static final layout shows.
 */
export function LensReveal() {
  const root = useRef<HTMLElement>(null);
  const { m } = useI18n();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 1,
        },
      });
      tl.fromTo(".lens-product", { scale: 0.62, autoAlpha: 0.2 }, { scale: 1, autoAlpha: 1, duration: 1 }, 0)
        .fromTo(".lens-title", { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -60, duration: 0.7 }, 0.2)
        .fromTo(".lens-line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, stagger: 0.12 }, 0.9)
        .fromTo(".lens-dot", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, stagger: 0.12 }, 1.2)
        .fromTo(".lens-callout-text", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12 }, 1.05)
        .to(".lens-callout", { autoAlpha: 0, duration: 0.4 }, 2.3)
        .to(".lens-product", { scale: 5.2, filter: "brightness(0.25)", duration: 1.4, ease: "power2.in" }, 2.4)
        .fromTo(".lens-final", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.2);
    },
    { scope: root },
  );

  const callouts = m.lens.callouts.map((c, i) => ({ ...c, ...CALLOUT_LAYOUT[i] }));

  // GSAP pins move the <section> into a pin-spacer div. This React-owned host keeps
  // that wrapper inside a stable node, so React can insert or remove siblings safely.
  return (
    <div className="pin-host">
      <section id="lens" ref={root} className="relative h-[100dvh] min-h-[640px] overflow-hidden bg-ink">

        <h2 className="lens-title absolute inset-x-0 top-[13%] z-10 mx-auto px-5 text-center text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-bone">
          {m.lens.title}
        </h2>

        <div className="absolute inset-0 grid place-items-center">
          <div className="lens-product relative aspect-square w-[min(62vh,86vw)] will-change-transform motion-reduce:w-[min(46vh,70vw)]">
            <img
              src={IMG.front}
              alt={m.lens.imgAlt}
              className="h-full w-full rounded-[20px] object-cover"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_80px_30px_#0b0b0c]" />
          </div>
        </div>

        {callouts.map(c => (
          <div
            key={c.pos}
            className={cn(
              "lens-callout absolute z-10 hidden items-center gap-4 md:flex",
              c.pos,
              c.side === "right" && "flex-row-reverse text-right",
            )}
          >
            <div className="lens-callout-text">
              <p className="text-[22px] font-semibold tracking-[-0.03em] text-bone">{c.title}</p>
              <p className="text-[13px] text-dim">{c.body}</p>
            </div>
            <svg width="120" height="12" viewBox="0 0 120 12" aria-hidden="true">
              <path
                className="lens-line"
                d={c.side === "left" ? "M0 6 H110" : "M120 6 H10"}
                stroke="#ff5a1f"
                strokeWidth="1.5"
                fill="none"
              />
              <circle className="lens-dot" cx={c.side === "left" ? 114 : 6} cy="6" r="3" fill="#ff5a1f" />
            </svg>
          </div>
        ))}

        {/* Mobile callouts: a compact 2x2 grid at the bottom. */}
        <div className="lens-callout absolute inset-x-5 bottom-8 z-10 grid grid-cols-2 gap-x-4 gap-y-3 md:hidden">
          {callouts.map(c => (
            <div key={c.pos} className="lens-callout-text border-l border-signal/60 pl-3">
              <p className="text-[16px] font-semibold text-bone">{c.title}</p>
              <p className="text-[12px] text-dim">{c.body}</p>
            </div>
          ))}
        </div>

        <p className="lens-final pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 px-6 text-center text-[clamp(1.8rem,4.4vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-bone opacity-0 motion-reduce:hidden">
          {m.lens.final}
          <span className="mt-3 block text-[17px] font-normal tracking-normal text-dim">{m.lens.finalSub}</span>
        </p>
      </section>
    </div>
  );
}
