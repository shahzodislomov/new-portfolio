import Lenis from "lenis";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger } from "./gsap";

type LaunchContextValue = {
  scrollTo: (target: string) => void;
};

const LaunchContext = createContext<LaunchContextValue | null>(null);

/**
 * Lenis wraps native scroll, so sticky positioning and anchors keep working.
 * Its RAF runs on the GSAP ticker so ScrollTrigger and Lenis never drift apart.
 * Lenis honors prefers-reduced-motion by default (smoothing off).
 */
export function LaunchProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({ anchors: { offset: 0 }, lerp: 0.11 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else document.querySelector(target)?.scrollIntoView();
  };

  return (
    <LaunchContext.Provider value={{ scrollTo }}>
      {children}
    </LaunchContext.Provider>
  );
}

export function useLaunch() {
  const ctx = useContext(LaunchContext);
  if (!ctx) throw new Error("useLaunch must be used inside LaunchProvider");
  return ctx;
}
