import { useI18n } from "@/i18n";
import { fmt } from "@/i18n/locales";
import { LAUNCH_AT } from "@/lib/assets";
import { cn } from "@/lib/utils";
import { ArrowRight } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

function remaining() {
  const ms = Math.max(0, LAUNCH_AT.getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Each digit slides when it changes. Only this small subtree re-renders each second. */
function Digit({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: 0.45, ease }}
          className="absolute inset-0 text-center"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Countdown() {
  const { m } = useI18n();
  const [t, setT] = useState(remaining);
  useEffect(() => {
    if (LAUNCH_AT.getTime() <= Date.now()) return;
    const id = window.setInterval(() => setT(remaining()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (t.d === 0 && t.h === 0 && t.m === 0 && t.s === 0) {
    return <p role="status" className="max-w-[36ch] text-[18px] leading-relaxed text-dim">{m.reserve.launchComplete}</p>;
  }
  const units = [
    { id: "days", label: m.reserve.units.days, v: t.d },
    { id: "hours", label: m.reserve.units.hours, v: t.h },
    { id: "min", label: m.reserve.units.min, v: t.m },
    { id: "sec", label: m.reserve.units.sec, v: t.s },
  ];
  return (
    <div className="flex gap-5 md:gap-8" aria-label={fmt(m.reserve.countdownAria, { d: t.d, h: t.h, m: t.m })}>
      {units.map(u => (
        <div key={u.id}>
          <p className="font-mono text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-none tracking-[-0.04em] text-bone" aria-hidden="true">
            {String(u.v).padStart(2, "0").split("").map((ch, i) => (
              <Digit key={i} value={ch} />
            ))}
          </p>
          <p className="mt-2 text-[12px] text-dim">{u.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Magnetic button: pointer offset feeds spring-smoothed motion values. */
function MagneticButton({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.button
      ref={ref}
      type="submit"
      disabled={disabled}
      style={{ x, y }}
      onPointerMove={e => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.3);
        y.set((e.clientY - r.top - r.height / 2) * 0.4);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.97 }}
      className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-signal px-7 text-[15px] font-semibold text-ink shadow-[0_18px_50px_-18px_rgba(255,90,31,0.9)] transition-shadow hover:shadow-[0_22px_60px_-14px_rgba(255,90,31,1)] disabled:opacity-60"
    >
      {children}
      <ArrowRight size={17} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
    </motion.button>
  );
}

const EDITIONS = [
  { id: "graphite", swatch: "bg-[#2b2b2f]" },
  { id: "signal", swatch: "bg-signal" },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Reserve() {
  const { m } = useI18n();
  const r = m.reserve;
  const [edition, setEdition] = useState<(typeof EDITIONS)[number]["id"]>("graphite");
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const emailId = useId();
  const reduce = useReducedMotion();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError(true);
      return;
    }
    setError(false);
    setStatus("sending");
    // Demo only: the reservation is kept in this browser and nothing is sent.
    window.setTimeout(() => {
      try {
        localStorage.setItem("corvid-reservation", JSON.stringify({ email: email.trim(), edition }));
      } catch {
        // Storage can be unavailable in private mode; the success state still shows.
      }
      setStatus("done");
    }, 700);
  };

  return (
    <section id="reserve" className="relative overflow-hidden bg-ink py-24 md:py-40">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/10 blur-[140px]" />
      <div className="shell relative grid gap-16 md:grid-cols-[1.1fr_1fr] md:items-end">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease }}
        >
          <h2 className="max-w-[12ch] text-[clamp(2.8rem,6.4vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-bone">
            {r.title}
          </h2>
          <div className="mt-10">
            <Countdown />
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease, delay: 0.12 }}
          className="relative rounded-[20px] border border-line bg-panel/80 p-6 backdrop-blur md:p-9"
        >
          <AnimatePresence mode="wait" initial={false}>
            {status !== "done" ? (
              <motion.form
                key="form"
                onSubmit={submit}
                noValidate
                exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
              >
                <p className="text-[14px] font-medium text-bone">{r.edition}</p>
                <div role="radiogroup" aria-label={r.edition} className="mt-3 grid grid-cols-2 gap-2">
                  {EDITIONS.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={edition === item.id}
                      onClick={() => setEdition(item.id)}
                      className={cn(
                        "relative flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] transition-colors",
                        edition === item.id ? "border-transparent text-bone" : "border-line text-dim hover:text-bone",
                      )}
                    >
                      {edition === item.id && (
                        <motion.span
                          layoutId="edition-ring"
                          className="absolute inset-0 rounded-2xl border-2 border-signal"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className={cn("relative h-5 w-5 rounded-full ring-1 ring-white/20", item.swatch)} />
                      <span className="relative">{r.editions[item.id]}</span>
                    </button>
                  ))}
                </div>

                <label htmlFor={emailId} className="mt-7 block text-[14px] font-medium text-bone">
                  {r.email}
                </label>
                <input
                  id={emailId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    if (error) setError(false);
                  }}
                  aria-invalid={error}
                  aria-describedby={`${emailId}-help`}
                  placeholder={r.placeholder}
                  className={cn(
                    "mt-2 h-13 w-full rounded-2xl border bg-ink px-4 py-3.5 text-[16px] text-bone placeholder:text-white/30 outline-none transition-colors focus:border-signal",
                    error ? "border-destructive" : "border-white/14",
                  )}
                />
                <AnimatePresence initial={false} mode="wait">
                  <motion.p
                    key={error ? "error" : "help"}
                    id={`${emailId}-help`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn("mt-2 text-[13px]", error ? "text-destructive" : "text-dim")}
                  >
                    {error ? r.error : r.help}
                  </motion.p>
                </AnimatePresence>

                <div className="mt-7">
                  <MagneticButton disabled={status === "sending"}>
                    {status === "sending" ? r.sending : r.submit}
                  </MagneticButton>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease }}
                className="py-6"
                role="status"
              >
                <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
                  <circle cx="28" cy="28" r="26" fill="none" stroke="rgba(255,90,31,0.3)" strokeWidth="2" />
                  <motion.path
                    d="M17 29 L25 37 L40 20"
                    fill="none"
                    stroke="#ff5a1f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6, delay: 0.15, ease }}
                  />
                </svg>
                <h3 className="mt-6 text-[28px] font-semibold tracking-[-0.03em] text-bone">{r.doneTitle}</h3>
                <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-dim">
                  {fmt(r.doneBody, { edition: r.editions[edition], email: email.trim() })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setEmail("");
                  }}
                  className="mt-6 text-[14px] text-signal underline-offset-4 hover:underline"
                >
                  {r.again}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
