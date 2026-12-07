// Demo-prep locale contract. Copy to src/i18n/locales.ts.
// This file is the single source of truth: the provider, the catalogs (via Locale) and the
// public /locales.json manifest are all derived from SUPPORTED below.

/**
 * Every locale the contract knows. To add a language (e.g. es, fr), add one entry here with
 * its canonical code, BCP 47 html tag, endonym and aliases, then list it in SUPPORTED on the
 * sites that ship it. Aliases are lowercase, with "-" as the separator.
 */
const REGISTRY = {
  en: { html: "en", name: "English", cjk: false, aliases: ["en-us", "en-gb", "english"] },
  "zh-TW": {
    html: "zh-Hant-TW",
    name: "繁體中文",
    cjk: true,
    aliases: ["zh-hant", "zh-hk", "zh-mo", "zh-hant-tw", "tw", "hk", "zh-tc"],
  },
  "zh-CN": {
    html: "zh-Hans-CN",
    name: "简体中文",
    cjk: true,
    aliases: ["zh-hans", "zh-sg", "zh-hans-cn", "zh", "cn", "zh-sc"],
  },
  ko: { html: "ko", name: "한국어", cjk: true, aliases: ["kr", "ko-kr", "kor"] },
  ja: { html: "ja", name: "日本語", cjk: true, aliases: ["jp", "ja-jp", "jpn"] },
  pt: { html: "pt-BR", name: "Português", cjk: false, aliases: ["pt-br", "pt-pt", "br", "por"] },
} as const;

type KnownLocale = keyof typeof REGISTRY;

/**
 * Locales THIS site ships, in display order. "en" is required and must be first.
 * Each listed locale needs a catalog in messages/ (CATALOGS in index.tsx enforces it).
 * A known locale that is not listed here falls back to English.
 */
export const SUPPORTED = ["en", "zh-TW", "zh-CN", "ko", "ja", "pt"] as const satisfies readonly KnownLocale[];

export type Locale = (typeof SUPPORTED)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_PARAM = "locale";

export const LOCALES = SUPPORTED.map(code => ({ code, ...REGISTRY[code] }));

export function localeInfo(code: Locale) {
  return LOCALES.find(l => l.code === code)!;
}

/** Case-insensitive, "_" equals "-". Unknown or unsupported values fall back to English. */
export function parseLocale(raw: string | null | undefined): Locale {
  if (!raw) return DEFAULT_LOCALE;
  const v = raw.trim().toLowerCase().replace(/_/g, "-");
  const hit = LOCALES.find(l => l.code.toLowerCase() === v || (l.aliases as readonly string[]).includes(v));
  return hit ? hit.code : DEFAULT_LOCALE;
}

/** Fills {name} placeholders. */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

/**
 * Public manifest served at /locales.json. A gallery or admin API reads it to learn which
 * languages this site supports, and appends ?locale= only for codes in this list.
 * Bump `version` only for breaking schema changes.
 */
export function localeManifest() {
  return {
    version: 1,
    param: LOCALE_PARAM,
    default: DEFAULT_LOCALE,
    locales: LOCALES.map(l => ({ code: l.code, lang: l.html, name: l.name })),
  };
}
