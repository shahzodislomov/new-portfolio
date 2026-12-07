// Demo-prep i18n provider. Copy to src/i18n/index.tsx and register every catalog in CATALOGS.
// The URL is the only control: ?locale=ko (or kr, ko-KR) selects Korean. There is no visible
// language switcher, so the provider only reads the URL and exposes no setter. No cookies,
// no localStorage, no browser-language detection, so a demo link always renders the same.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LOCALE, localeInfo, parseLocale, type Locale } from "./locales";
import { en, type Messages } from "./messages/en";
import { ja } from "./messages/ja";
import { ko } from "./messages/ko";
import { pt } from "./messages/pt";
import { zhCN } from "./messages/zh-CN";
import { zhTW } from "./messages/zh-TW";

const CATALOGS: Record<Locale, Messages> = { en, "zh-TW": zhTW, "zh-CN": zhCN, ko, ja, pt };

type I18nValue = {
  locale: Locale;
  /** BCP 47 tag for Intl formatting and the html lang attribute. */
  tag: string;
  m: Messages;
  formatNumber: (n: number, options?: Intl.NumberFormatOptions) => string;
  formatDate: (d: Date, options?: Intl.DateTimeFormatOptions) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

const readUrlLocale = () =>
  typeof window === "undefined" ? DEFAULT_LOCALE : parseLocale(new URLSearchParams(window.location.search).get("locale"));

/** Optional hook for layout-measuring libraries, e.g. () => ScrollTrigger.refresh(). */
type Props = { children: ReactNode; onLocaleApplied?: () => void };

export function I18nProvider({ children, onLocaleApplied }: Props) {
  const [locale, setLocale] = useState<Locale>(readUrlLocale);

  useEffect(() => {
    const onPop = () => setLocale(readUrlLocale());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const info = localeInfo(locale);
  const m = CATALOGS[locale];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = info.html;
    root.dataset.cjk = String(info.cjk);
    document.title = m.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.meta.description);
    if (!onLocaleApplied) return;
    // Copy length changes move layout; re-measure after paint.
    const id = requestAnimationFrame(onLocaleApplied);
    return () => cancelAnimationFrame(id);
  }, [info, m, onLocaleApplied]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      tag: info.html,
      m,
      formatNumber: (n, options) => new Intl.NumberFormat(info.html, options).format(n),
      formatDate: (d, options) => new Intl.DateTimeFormat(info.html, options).format(d),
    }),
    [locale, info, m],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
