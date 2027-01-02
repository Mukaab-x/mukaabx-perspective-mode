import { worldSounds } from './world/worldSounds'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { HudOverlay } from './components/HudOverlay'
import { InfoModal } from './components/InfoModal'
import { JordanianFlappyGame } from './components/JordanianFlappyGame'
import { LanguagePopup } from './components/LanguagePopup'
import { TouchControls } from './components/TouchControls'
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary'
import { MUKAAB_CONTENT } from './data/mukaabContent'
import { SITE_COPY } from './i18n/foundationCopy'
import {
  hasSessionLanguageSelection,
  markSessionLanguageSelected,
} from './i18n/locale'
import type { Locale } from './i18n/types'
import { useLocale } from './i18n/useLocale'
import { useExperienceStore, type ControlScheme } from './store/useExperienceStore'
import type { TouchInputState } from './world/components/FirstPersonController'
import type { InteractiveZoneId } from './world/constants'

const MukaabWorldCanvas = lazy(() => import('./world/MukaabWorldCanvas'))

function detectPreferredControlScheme(): ControlScheme {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'fps'
  }
  const hasPointerLock =
    'requestPointerLock' in document.createElement('canvas')
  const isTouchPrimary =
    window.matchMedia &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches
  return hasPointerLock && !isTouchPrimary ? 'fps' : 'touch'
}

function App() {
  const { locale, direction, setLocale, toggleLocale } = useLocale()
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(() =>
    hasSessionLanguageSelection(),
  )
  const controlScheme = useExperienceStore((state) => state.controlScheme)
  const hasStarted = useExperienceStore((state) => state.hasStarted)
  const activeZoneId = useExperienceStore((state) => state.activeZoneId)
  const openModalZoneId = useExperienceStore((state) => state.openModalZoneId)
  const setControlScheme = useExperienceStore((state) => state.setControlScheme)
  const markStarted = useExperienceStore((state) => state.markStarted)
  const openZoneModal = useExperienceStore((state) => state.openZoneModal)
  const closeZoneModal = useExperienceStore((state) => state.closeZoneModal)
  const [contextLost, setContextLost] = useState(false)
  const [requestLockSignal, setRequestLockSignal] = useState(0)
  const [isFlappyOpen, setIsFlappyOpen] = useState(false)
  const touchInputRef = useRef<TouchInputState>({
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    jumpRequested: false,
  })

  const copy = SITE_COPY[locale]
  const content = MUKAAB_CONTENT[locale]

  useEffect(() => {
    setControlScheme(detectPreferredControlScheme())
  }, [setControlScheme])

  const handleContextLost = useCallback(() => {
    setContextLost(true)
  }, [])

  const handleRequestPlay = useCallback(() => {
    setRequestLockSignal((n) => n + 1)
  }, [])

  const handleSelectLanguage = useCallback(
    (nextLocale: Locale) => {
      setLocale(nextLocale)
      markSessionLanguageSelected()
      setHasSelectedLanguage(true)
    },
    [setLocale],
  )

  const handleStartExplore = useCallback(() => {
    markStarted()
    if (controlScheme === 'fps') {
      setRequestLockSignal((n) => n + 1)
    }
  }, [markStarted, controlScheme])

  const handleInteract = useCallback(
    (zoneId: InteractiveZoneId) => {
      worldSounds.interact()
      if (document.pointerLockElement) {
        document.exitPointerLock?.()
      }
      openZoneModal(zoneId)
    },
    [openZoneModal],
  )

  const handleResumeExplore = useCallback(() => {
    closeZoneModal()
    setRequestLockSignal((n) => n + 1)
  }, [closeZoneModal])

  const handleOpenContactFallback = useCallback(() => {
    openZoneModal('contact')
  }, [openZoneModal])

  const handleOpenMiniGame = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.()
    }
    closeZoneModal()
    setIsFlappyOpen(true)
  }, [closeZoneModal])

  const handleExitMiniGame = useCallback(() => {
    setIsFlappyOpen(false)
  }, [])

  return (
    <div className="world-shell">
      <HudOverlay
        copy={copy}
        content={content}
        hasSelectedLanguage={hasSelectedLanguage}
        onToggleLocale={toggleLocale}
        onStartExplore={handleStartExplore}
        onRequestPlay={handleRequestPlay}
        onInteractZone={handleInteract}
      />

      {!hasSelectedLanguage && (
        <LanguagePopup onSelectLanguage={handleSelectLanguage} />
      )}

      {contextLost ? (
        <div className="webgl-fallback" role="alert">
          <div className="webgl-fallback-card">
            <div className="fallback-cube-mark" aria-hidden="true" />
            <h1 className="fallback-title">{copy.webglErrorTitle}</h1>
            <p className="fallback-body">{copy.webglErrorBody}</p>
            <button
              type="button"
              className="btn btn-green"
              onClick={handleOpenContactFallback}
            >
              {copy.contactButton}
            </button>
          </div>
        </div>
      ) : (
        <WebGLErrorBoundary
          title={copy.webglErrorTitle}
          body={copy.webglErrorBody}
          ctaLabel={copy.contactButton}
          onFallback={handleOpenContactFallback}
        >
          <Suspense
            fallback={
              <div className="world-loading" role="status" aria-live="polite">
                <div className="world-loading-card">
                  <div className="loading-cube" aria-hidden="true" />
                  <h1 className="loading-title">{copy.sceneLoadingTitle}</h1>
                  <p className="loading-subtitle">{copy.sceneLoadingSubtitle}</p>
                </div>
              </div>
            }
          >
            <MukaabWorldCanvas
              copy={copy}
              direction={direction}
              controlScheme={controlScheme}
              hasStarted={hasStarted}
              isModalOpen={openModalZoneId !== null || isFlappyOpen}
              requestLockSignal={requestLockSignal}
              touchInputRef={touchInputRef}
              onInteract={handleInteract}
              onContextLost={handleContextLost}
            />
          </Suspense>
        </WebGLErrorBoundary>
      )}

      {controlScheme === 'touch' && hasStarted && !openModalZoneId && !isFlappyOpen && !contextLost && (
        <TouchControls
          copy={copy}
          touchInputRef={touchInputRef}
          activeZoneId={activeZoneId}
          onInteract={handleInteract}
        />
      )}

      {openModalZoneId && !isFlappyOpen && (
        <InfoModal
          zoneId={openModalZoneId}
          content={content}
          copy={copy}
          onSelectZone={openZoneModal}
          onToggleLocale={toggleLocale}
          onPlayMiniGame={handleOpenMiniGame}
          onClose={closeZoneModal}
          onResumeExplore={handleResumeExplore}
        />
      )}

      {isFlappyOpen && (
        <JordanianFlappyGame locale={locale} onExit={handleExitMiniGame} />
      )}
    </div>
  )
}

export default App
