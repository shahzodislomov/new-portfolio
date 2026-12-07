import { useI18n } from "@/i18n";
import { useLaunch } from "@/lib/launch-context";
import { cn } from "@/lib/utils";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { useState } from "react";
import { Wordmark } from "./Brand";

const LINKS = ["lens", "features", "gallery", "playground", "stack"] as const;

/** Motion: hides on scroll down, returns on scroll up. Scroll comes from useScroll, not a scroll listener. */
export function Nav() {
  const { scrollTo } = useLaunch();
  const { m } = useI18n();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useMotionValueEvent(scrollY, "change", latest => {
    const prev = scrollY.getPrevious() ?? 0;
    const nextHidden = latest > prev && latest > 240;
    if (nextHidden !== hidden) setHidden(nextHidden);
    const nextSolid = latest > 24;
    if (nextSolid !== solid) setSolid(nextSolid);
  });

  const go = (href: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    scrollTo(href);
  };

  return (
    <motion.header
      initial={reduce ? false : { y: -80, opacity: 0 }}
      animate={{ y: hidden ? -88 : 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 32, delay: hidden ? 0 : 0.1 }}
      className="fixed inset-x-0 top-0 z-40"
    >
      <div
        className={cn(
          "transition-colors duration-500",
          solid ? "border-b border-line bg-ink/75 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <nav className="shell flex h-16 items-center justify-between gap-4">
          <a href="#top" onClick={go("#top")} aria-label={m.nav.home}>
            <Wordmark />
          </a>
          <ul className="hidden items-center gap-7 lg:flex">
            {LINKS.map(id => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={go(`#${id}`)}
                  className="text-[13px] text-dim transition-colors hover:text-bone"
                >
                  {m.nav.links[id]}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#reserve"
              onClick={go("#reserve")}
              className="whitespace-nowrap rounded-full bg-bone px-4 py-2 text-[13px] font-medium text-ink transition-transform active:scale-[0.97]"
            >
              {m.nav.reserve}
            </a>
          </div>
        </nav>
      </div>
    </motion.header>
  );
}
