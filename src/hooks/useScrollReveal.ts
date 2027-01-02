import { useEffect, useState } from 'react'

/**
 * Tracks which section ID is currently most visible for sticky navbar indicators.
 * Used exclusively inside the isolated memoized <CorporateHeader /> component
 * so scrolling never triggers full-page React re-renders.
 */
export function useActiveSection(
  sectionIds: ReadonlyArray<string>,
  fallbackId: string,
): string {
  const [activeId, setActiveId] = useState(fallbackId)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const visibleRatios = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio)
          } else {
            visibleRatios.delete(entry.target.id)
          }
        }

        let bestId = ''
        let bestRatio = 0
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = id
          }
        }
        if (bestId) setActiveId(bestId)
      },
      {
        threshold: [0.2, 0.5],
        rootMargin: '-80px 0px -40% 0px',
      },
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [sectionIds])

  return activeId
}
