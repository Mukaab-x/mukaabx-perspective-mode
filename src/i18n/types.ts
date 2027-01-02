import type { InteractiveZoneId } from '../world/constants'

export const SUPPORTED_LOCALES = ['ar', 'en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

export type Direction = 'rtl' | 'ltr'

export const LOCALE_DIRECTION = {
  ar: 'rtl',
  en: 'ltr',
} as const satisfies Record<Locale, Direction>

export interface ServiceLabel {
  readonly eyebrow: string
  readonly title: string
  readonly note: string
}

export interface ProjectLabel {
  readonly eyebrow: string
  readonly title: string
  readonly summary: string
}

export interface SiteCopy {
  readonly brandName: string
  readonly brandAltName: string
  readonly langToggleLabel: string
  readonly langToggleAria: string
  readonly touchHint: string
  readonly touchInteractLabel: string
  readonly touchJumpLabel: string
  readonly welcomeTitle: string
  readonly welcomeSubtitle: string
  readonly welcomeCta: string
  readonly enterExploreTitle: string
  readonly enterExploreCta: string
  readonly enterExploreHint: string
  readonly interactVerb: string
  readonly sprintBadge: string
  readonly discoveredLabel: string
  readonly allDiscoveredLabel: string
  readonly journalButton: string
  readonly journalTitle: string
  readonly contactButton: string
  readonly modalCloseAria: string
  readonly modalPrevLabel: string
  readonly modalNextLabel: string
  readonly modalResumeLabel: string
  readonly modalQuickJumpLabel: string
  readonly controlsMove: string
  readonly controlsTurn: string
  readonly controlsSprint: string
  readonly controlsJump: string
  readonly controlsInteract: string
  readonly controlsPause: string
  readonly sensitivityLabel: string
  readonly sceneLoadingTitle: string
  readonly sceneLoadingSubtitle: string
  readonly webglErrorTitle: string
  readonly webglErrorBody: string
  readonly hqPlaqueEyebrow: string
  readonly hqPlaqueTitle: string
  readonly arrivalEyebrow: string
  readonly arrivalTitle: string
  readonly northEyebrow: string
  readonly northTitle: string
  readonly footerNote: string
  readonly zoneNames: Record<InteractiveZoneId, string>
  readonly services: {
    readonly consulting: ServiceLabel
    readonly accounting: ServiceLabel
    readonly erp: ServiceLabel
    readonly platforms: ServiceLabel
  }
  readonly projects: {
    readonly basmaTech: ProjectLabel
    readonly redPower: ProjectLabel
    readonly techDevCenter: ProjectLabel
    readonly successPartners: ProjectLabel
  }
}
