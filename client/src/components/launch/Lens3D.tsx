import { useI18n } from "@/i18n";
import { HandGrabbing } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Lens3DCanvas = lazy(() => import("./Lens3DCanvas"));

/** Three.js is large, so the canvas chunk loads only when the section nears the viewport. */
export function Lens3D() {
  const { m } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [mount, setMount] = useState(false);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section id="build" ref={ref} className="relative overflow-hidden bg-ink">
      <div className="relative h-[78dvh] min-h-[520px] w-full">
        {mount ? (
          <Suspense fallback={<div className="h-full w-full animate-pulse bg-panel/40" />}>
            <Lens3DCanvas reduce={reduce} />
          </Suspense>
        ) : (
          <div className="h-full w-full bg-panel/40" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="shell flex flex-col gap-6 pb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="max-w-[14ch] text-[clamp(2.2rem,4.6vw,4rem)] font-semibold leading-[1] tracking-[-0.045em] text-bone">
                {m.build.title}
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 text-[14px] text-dim">
              <HandGrabbing size={18} weight="bold" className="text-signal" />
              {m.build.hint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
