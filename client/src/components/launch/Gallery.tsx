import { useI18n } from "@/i18n";
import { IMG } from "@/lib/assets";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useRef } from "react";

// Layout and exposure data per frame; titles and alt text come from the locale catalog in the same order.
const SHOTS = [
  { src: IMG.night, meta: "f/1.4, 1/60 s, ISO 6400", w: "w-[78vw] md:w-[52vw]", ratio: "aspect-[3/2]" },
  { src: IMG.portrait, meta: "f/1.4, 1/250 s, ISO 400", w: "w-[64vw] md:w-[28vw]", ratio: "aspect-[4/5]" },
  { src: IMG.mountain, meta: "f/8, 1/500 s, ISO 100", w: "w-[78vw] md:w-[48vw]", ratio: "aspect-[3/2]" },
  { src: IMG.macro, meta: "f/2.8, 1/320 s, ISO 200", w: "w-[64vw] md:w-[26vw]", ratio: "aspect-[4/5]" },
  { src: IMG.studio, meta: "f/2, 1/15 s, ISO 1600", w: "w-[78vw] md:w-[46vw]", ratio: "aspect-[3/2]" },
];

/**
 * GSAP horizontal pan: on desktop the section pins and vertical scroll drives the
 * track sideways. Each photo also drifts inside its frame using containerAnimation.
 * On mobile and under reduced motion it is a native scroll-snap row.
 */
export function Gallery() {
  const { m } = useI18n();
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        const pan = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".pan-img").forEach(img => {
          gsap.fromTo(
            img,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: img.parentElement,
                containerAnimation: pan,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: wrap },
  );

  const reduce = typeof window !== "undefined" && prefersReducedMotion();

  // GSAP pins move the <section> into a pin-spacer div. This React-owned host keeps
  // that wrapper inside a stable node, so React can insert or remove siblings safely.
  return (
    <div className="pin-host">
      <section id="gallery" ref={wrap} className="relative overflow-hidden bg-ink md:h-[100dvh]">
        <div
          ref={track}
          className={
            "flex h-full items-center gap-5 overflow-x-auto px-5 py-24 [scrollbar-width:none] snap-x snap-mandatory md:gap-8 md:px-10 md:py-0 " +
            (reduce ? "md:overflow-x-auto" : "md:overflow-visible md:snap-none")
          }
        >
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center md:w-[34vw]">
            <h2 className="text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone">
              {m.gallery.title}
            </h2>
            <p className="mt-5 max-w-[34ch] text-[16px] leading-relaxed text-dim">
              {m.gallery.body}
            </p>
          </div>
          {SHOTS.map((shot, i) => (
            <figure key={shot.src} className={`${shot.w} shrink-0 snap-center`}>
              <div className={`relative ${shot.ratio} overflow-hidden rounded-[20px] bg-panel`}>
                <img
                  src={shot.src}
                  alt={m.gallery.shots[i].alt}
                  className="pan-img absolute inset-0 h-full w-full scale-[1.2] object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                <span className="text-[16px] font-medium text-bone">{m.gallery.shots[i].title}</span>
                <span className="font-mono text-[12px] text-dim">{shot.meta}</span>
              </figcaption>
            </figure>
          ))}
          <div className="w-[8vw] shrink-0" aria-hidden="true" />
        </div>
      </section>
    </div>
  );
}
