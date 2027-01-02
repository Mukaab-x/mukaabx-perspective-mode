import { LOCALE_DIRECTION, type Direction, type Locale } from './types'

export const DEFAULT_LOCALE: Locale = 'ar'
export const LOCALE_STORAGE_KEY = 'mukaabx.locale'
export const LANG_SESSION_KEY = 'mukaabx.langSelected'

export function hasSessionLanguageSelection(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(LANG_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function markSessionLanguageSelected(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(LANG_SESSION_KEY, '1')
  } catch {
    // Ignore storage access errors.
  }
}

function isLocale(value: string | null | undefined): value is Locale {
  return value === 'ar' || value === 'en'
}

export function getDirection(locale: Locale): Direction {
  return LOCALE_DIRECTION[locale]
}

/**
 * Resolves initial locale using:
 * 1. Saved visitor choice in localStorage.
 * 2. Browser language preferences (first match between 'ar' and 'en').
 * 3. Arabic ('ar', RTL) fallback.
 */
export function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return DEFAULT_LOCALE
  }

  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(saved)) {
      return saved
    }
  } catch {
    // Ignore storage access errors (private mode / strict policies).
  }

  const browserLanguages =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language]

  for (const rawTag of browserLanguages) {
    if (!rawTag) continue
    const base = rawTag.toLowerCase().split('-')[0]
    if (isLocale(base)) {
      return base
    }
  }

  return DEFAULT_LOCALE
}

export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Ignore storage access errors.
  }
}

export function applyDocumentLocale(locale: Locale): void {
  if (typeof document === 'undefined') return
  const html = document.documentElement
  html.lang = locale
  html.dir = getDirection(locale)
  document.title =
    locale === 'ar'
      ? 'مكعب X — للاستشارات وتقنية المعلومات'
      : 'Mukaab X — Consultation & IT Solutions'
}
