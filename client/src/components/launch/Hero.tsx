import { useI18n } from "@/i18n";
import { IMG } from "@/lib/assets";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { useLaunch } from "@/lib/launch-context";
import { ArrowDown, ArrowCounterClockwise } from "@phosphor-icons/react";
import { useRef } from "react";

/**
 * GSAP owns every animated element in this section.
 *
 * Intro: image settles, SplitText lines rise out of masks, UI staggers in.
 *
 * Exit ("built to disappear"): the section pins for 110% of a viewport and one
 * scrubbed timeline plays a deliberate shutter-close:
 *   1. supporting copy lifts and blurs away first,
 *   2. the headline dissolves letter by letter, left to right,
 *   3. a signal-orange iris ring closes on the lens while the photo is clipped
 *      to it and pushed forward, ending in black.
 * The next section opens from that black frame on the lens itself.
 *
 * The intro animates lines and `.hero-fade` children; the exit animates chars
 * and the `.hero-exit` wrappers, so the two timelines never touch the same
 * property on the same element. Everything is rebuilt when the locale changes.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const charsExit = useRef<gsap.core.Timeline | null>(null);
  const { scrollTo } = useLaunch();
  const { m, locale } = useI18n();

  const { contextSafe } = useGSAP(
    context => {
      if (prefersReducedMotion()) return;

      // Iris radius that fully uncovers the frame from the lens point.
      const openRadius = () => Math.hypot(window.innerWidth, window.innerHeight) * 1.05;

      // One pinned, scrubbed timeline holds the whole exit. It is built before the
      // split so onSplit can nest the character dissolve inside it.
      const exit = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=110%",
          pin: true,
          scrub: 0.8,
          refreshPriority: 1,
          invalidateOnRefresh: true,
        },
      });

      exit
        // 1. Supporting copy leaves first, so the headline is alone on stage.
        .to(".hero-exit-ui", { y: -24, autoAlpha: 0, filter: "blur(6px)", duration: 0.22, stagger: 0.04 }, 0)
        .to(".hero-cue", { autoAlpha: 0, duration: 0.1 }, 0)
        // 3. The iris closes on the lens and the photo pushes in behind it.
        .fromTo(
          root.current,
          { "--iris": () => `${openRadius()}px` },
          { "--iris": "0px", duration: 0.78, ease: "power2.inOut" },
          0.22,
        )
        .fromTo(".hero-iris-ring", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.24)
        .to(".hero-push", { scale: 1.35, duration: 0.78, ease: "power2.in" }, 0.22)
        .to(".hero-iris-ring", { autoAlpha: 0, duration: 0.08 }, 0.94);

      SplitText.create(".hero-title", {
        type: "lines,words,chars",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          // autoSplit replaces the char elements when fonts load or the width
          // changes, so swap the nested dissolve for one that targets the new chars.
          context.add(() => {
            if (charsExit.current) exit.remove(charsExit.current);
            // 2. The headline disappears, one character at a time.
            charsExit.current = gsap.timeline().to(self.chars, {
              autoAlpha: 0,
              yPercent: -30,
              filter: "blur(10px)",
              duration: 0.18,
              ease: "power1.in",
              stagger: { amount: 0.42, from: "start" },
            });
            exit.add(charsExit.current, 0.12);
          });

          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.from(".hero-img", { scale: 1.22, autoAlpha: 0, duration: 2.4, ease: "power3.out" }, 0)
            .from(self.lines, { yPercent: 115, duration: 1.3, stagger: 0.1 }, 0.45)
            .from(".hero-fade", { y: 20, autoAlpha: 0, duration: 1, stagger: 0.09 }, 1.0);
          intro.current = tl;
          return tl;
        },
      });
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true },
  );

  const onPointerMove = contextSafe((event: React.PointerEvent) => {
    if (prefersReducedMotion() || event.pointerType !== "mouse") return;
    const rect = root.current!.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(".hero-parallax", { x: nx * -28, y: ny * -18, duration: 1.2, ease: "power3.out", overwrite: "auto" });
  });

  const replay = () => intro.current?.restart();

  // GSAP pins move the <section> into a pin-spacer div. This React-owned host keeps
  // that wrapper inside a stable node, so React can insert or remove siblings safely.
  return (
    <div className="pin-host">
      <section
        id="top"
        ref={root}
        onPointerMove={onPointerMove}
        className="relative flex h-[100dvh] min-h-[640px] items-center overflow-hidden bg-ink [--iris-x:58%] [--iris-y:46%] md:[--iris-x:68%] md:[--iris-y:50%]"
      >
        {/* Stage: clipped to a circle centred on the lens. --iris (set on the section) drives both the clip and the ring. */}
        <div
          className="hero-stage absolute inset-0"
          style={{ clipPath: "circle(var(--iris, 150vmax) at var(--iris-x) var(--iris-y))" }}
        >
          <div className="hero-push absolute inset-0 origin-[58%_46%] md:origin-[68%_50%]">
            <div className="hero-parallax absolute -inset-8">
              <img
                src={IMG.hero}
                alt={m.hero.imgAlt}
                className="hero-img h-full w-full object-cover object-[68%_center]"
                fetchPriority="high"
              />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-transparent md:via-ink/40" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
        </div>

        {/* Iris ring: same radius as the clip, so the closing edge reads as a lens, not a glitch. */}
        <div
          aria-hidden="true"
          className="hero-iris-ring pointer-events-none absolute z-[5] rounded-full opacity-0"
          style={{
            left: "var(--iris-x)",
            top: "var(--iris-y)",
            width: "calc(var(--iris, 0px) * 2)",
            height: "calc(var(--iris, 0px) * 2)",
            transform: "translate(-50%, -50%)",
            boxShadow: "0 0 0 1.5px #ff5a1f, 0 0 40px 2px rgba(255,90,31,0.45), inset 0 0 60px rgba(255,90,31,0.25)",
          }}
        />

        <div className="hero-copy shell relative z-10 pt-24 pb-16">
          <div className="hero-exit-ui">
            <p className="hero-fade mb-5 text-[13px] font-medium uppercase tracking-[0.2em] text-signal">
              {m.hero.eyebrow}
            </p>
          </div>
          <h1
            key={locale}
            className="hero-title max-w-[9ch] text-[clamp(3.4rem,9vw,8.25rem)] font-semibold leading-[0.92] tracking-[-0.045em] text-bone"
          >
            {m.hero.title}
          </h1>
          <div className="hero-exit-ui">
            <p className="hero-fade mt-7 max-w-[44ch] text-[17px] leading-relaxed text-dim">{m.hero.body}</p>
            <div className="hero-fade mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo("#reserve")}
                className="rounded-full bg-signal px-6 py-3 text-[15px] font-semibold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              >
                {m.hero.ctaPrimary}
              </button>
              <button
                type="button"
                onClick={() => scrollTo("#lens")}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-[15px] text-bone transition-colors hover:border-white/40"
              >
                {m.hero.ctaSecondary}
                <ArrowDown size={16} weight="bold" />
              </button>
            </div>
          </div>
        </div>

        <div className="hero-cue absolute bottom-8 right-6 z-10 md:right-10">
          <button
            type="button"
            onClick={replay}
            aria-label={m.hero.replay}
            title={m.hero.replayTitle}
            className="hero-fade grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-ink/60 text-bone backdrop-blur transition-colors hover:border-signal hover:text-signal"
          >
            <ArrowCounterClockwise size={18} weight="bold" />
          </button>
        </div>
      </section>
    </div>
  );
}
