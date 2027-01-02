import { useCallback, useEffect, useState } from 'react'
import {
  applyDocumentLocale,
  getDirection,
  persistLocale,
  resolveInitialLocale,
} from './locale'
import type { Direction, Locale } from './types'

interface UseLocaleResult {
  readonly locale: Locale
  readonly direction: Direction
  readonly isRtl: boolean
  readonly setLocale: (next: Locale) => void
  readonly toggleLocale: () => void
}

export function useLocale(): UseLocaleResult {
  const [locale, setLocaleState] = useState<Locale>(() => resolveInitialLocale())

  useEffect(() => {
    applyDocumentLocale(locale)
    persistLocale(locale)
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
  }, [])

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'))
  }, [])

  const direction = getDirection(locale)

  return {
    locale,
    direction,
    isRtl: direction === 'rtl',
    setLocale,
    toggleLocale,
  }
}
