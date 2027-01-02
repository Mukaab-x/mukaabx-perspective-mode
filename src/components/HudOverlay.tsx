import { BookOpen, Globe, Mail, X } from 'lucide-react'
import { useState } from 'react'
import {
  TOTAL_DISCOVERABLE_ZONES,
  ZONE_ORDER,
  type MukaabSiteContent,
} from '../data/mukaabContent'
import type { SiteCopy } from '../i18n/types'
import { useExperienceStore } from '../store/useExperienceStore'
import type { InteractiveZoneId } from '../world/constants'

interface HudOverlayProps {
  readonly copy: SiteCopy
  readonly content: MukaabSiteContent
  readonly hasSelectedLanguage: boolean
  readonly onToggleLocale: () => void
  readonly onStartExplore: () => void
  readonly onRequestPlay: () => void
  readonly onInteractZone: (zoneId: InteractiveZoneId) => void
}

export function HudOverlay({
  copy,
  content,
  hasSelectedLanguage,
  onToggleLocale,
  onStartExplore,
  onRequestPlay,
  onInteractZone,
}: HudOverlayProps) {
  const [isJournalOpen, setIsJournalOpen] = useState(false)
  const controlScheme = useExperienceStore((s) => s.controlScheme)
  const hasStarted = useExperienceStore((s) => s.hasStarted)
  const isPointerLocked = useExperienceStore((s) => s.isPointerLocked)
  const isSprinting = useExperienceStore((s) => s.isSprinting)
  const activeZoneId = useExperienceStore((s) => s.activeZoneId)
  const openModalZoneId = useExperienceStore((s) => s.openModalZoneId)
  const discoveredZones = useExperienceStore((s) => s.discoveredZones)
  const mouseSensitivity = useExperienceStore((s) => s.mouseSensitivity)
  const setMouseSensitivity = useExperienceStore((s) => s.setMouseSensitivity)
  const discoveredCount = discoveredZones.length

  const isFps = controlScheme === 'fps'
  const isModalOpen = openModalZoneId !== null
  const activeZoneName = activeZoneId ? copy.zoneNames[activeZoneId] : null
  const progressPct = Math.min(
    100,
    Math.round((discoveredCount / TOTAL_DISCOVERABLE_ZONES) * 100),
  )
  const allDiscovered = discoveredCount >= TOTAL_DISCOVERABLE_ZONES

  return (
    <div className="hud-layer">
      {/* === Top Minimal Bar === */}
      <header className="hud-topbar">
        <div className="hud-top-start">
          <div className="hud-brand-pill">
            <img
              src="/brand/logo-on-dark.png"
              alt={copy.brandName}
              className="hud-brand-logo"
            />
          </div>

          {/* Subtle Exploration Progress Chip */}
          <div
            className={`hud-progress-chip ${allDiscovered ? 'hud-progress-complete' : ''}`}
            aria-label={`${copy.discoveredLabel}: ${discoveredCount} / ${TOTAL_DISCOVERABLE_ZONES}`}
          >
            <div className="hud-progress-row">
              <span className="hud-progress-label">
                {allDiscovered ? copy.allDiscoveredLabel : copy.discoveredLabel}
              </span>
              <span className="hud-progress-count">
                {discoveredCount} / {TOTAL_DISCOVERABLE_ZONES}
              </span>
            </div>
            <div className="hud-progress-track" aria-hidden="true">
              <div
                className="hud-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="btn btn-hud-outline"
            onClick={() => setIsJournalOpen((prev) => !prev)}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>{copy.journalButton}</span>
          </button>
          <button
            type="button"
            className="btn btn-hud-outline"
            onClick={() => {
              setIsJournalOpen(false)
              onInteractZone('contact')
            }}
          >
            <Mail size={15} aria-hidden="true" />
            <span>{copy.contactButton}</span>
          </button>
          <button
            type="button"
            className="btn btn-hud-green"
            onClick={onToggleLocale}
            aria-label={copy.langToggleAria}
          >
            <Globe size={15} aria-hidden="true" />
            <span>{copy.langToggleLabel}</span>
          </button>
        </div>
      </header>

      {/* === First-Visit Welcome Intro === */}
      {hasSelectedLanguage && !hasStarted && !isModalOpen && (
        <div className="welcome-intro-backdrop">
          <div className="welcome-intro-card" role="dialog" aria-modal="true">
            <img
              src="/brand/logo-on-dark.png"
              alt={copy.brandName}
              className="welcome-intro-logo"
            />
            <h1 className="welcome-intro-title">{copy.welcomeTitle}</h1>
            <p className="welcome-intro-subtitle">{copy.welcomeSubtitle}</p>

            {isFps ? (
              <div className="welcome-controls-grid">
                <div className="welcome-control-item">
                  <kbd className="hud-keycap">WASD</kbd>
                  <span>{copy.controlsMove}</span>
                </div>
                <div className="welcome-control-item">
                  <kbd className="hud-keycap">Shift</kbd>
                  <span>{copy.controlsSprint}</span>
                </div>
                <div className="welcome-control-item">
                  <kbd className="hud-keycap">Space</kbd>
                  <span>{copy.controlsJump}</span>
                </div>
                <div className="welcome-control-item">
                  <kbd className="hud-keycap hud-keycap-green">E</kbd>
                  <span>{copy.controlsInteract}</span>
                </div>
                <div className="welcome-control-item">
                  <kbd className="hud-keycap">Q / R</kbd>
                  <span>{copy.controlsTurn}</span>
                </div>
                <div className="welcome-control-item">
                  <kbd className="hud-keycap">Esc</kbd>
                  <span>{copy.controlsPause}</span>
                </div>
              </div>
            ) : (
              <p className="welcome-touch-hint">{copy.touchHint}</p>
            )}

            <button
              type="button"
              className="btn btn-green welcome-cta-btn"
              onClick={onStartExplore}
            >
              {copy.welcomeCta}
            </button>
          </div>
        </div>
      )}

      {/* === Directory / Discovery Journal Drawer === */}
      {isJournalOpen && !isModalOpen && (
        <aside className="hud-journal-drawer" aria-label={copy.journalTitle}>
          <div className="hud-journal-header">
            <h2 className="hud-journal-title">{copy.journalTitle}</h2>
            <button
              type="button"
              className="hud-journal-close"
              onClick={() => setIsJournalOpen(false)}
              aria-label={copy.modalCloseAria}
            >
              <X size={16} />
            </button>
          </div>
          <div className="hud-journal-list">
            {ZONE_ORDER.map((id) => {
              const entry = content.zones[id]
              const isDiscovered = discoveredZones.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  className="hud-journal-item"
                  onClick={() => {
                    setIsJournalOpen(false)
                    onInteractZone(id)
                  }}
                >
                  <span className="hud-journal-item-meta">
                    <span className="hud-journal-code">{entry.code}</span>
                    <span className="hud-journal-cat">{entry.categoryLabel}</span>
                  </span>
                  <span className="hud-journal-item-title">
                    {isDiscovered && (
                      <span className="chip-discovered-dot" aria-hidden="true" />
                    )}
                    <span>{entry.title}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {/* === Game-style Center Crosshair (FPS Locked & no modal open) === */}
      {isFps && isPointerLocked && !isModalOpen && (
        <div
          className={`hud-crosshair ${activeZoneId ? 'hud-crosshair-active' : ''}`}
          aria-hidden="true"
        >
          <span className="crosshair-dot" />
          <span className="crosshair-frame" />
        </div>
      )}

      {/* === Bottom Area: Play Prompt / [E] Interact / Controls Legend === */}
      {hasStarted && !isModalOpen && (
        <div className="hud-bottom-stack">
          {/* Interactive zone prompt when standing near or aiming at a landmark */}
          {isFps && isPointerLocked && activeZoneId && activeZoneName && (
            <button
              type="button"
              className="hud-interact-prompt"
              onClick={() => onInteractZone(activeZoneId)}
            >
              <kbd className="hud-keycap hud-keycap-green">E</kbd>
              <span className="hud-interact-text">
                {copy.interactVerb} <strong>{activeZoneName}</strong>
              </span>
            </button>
          )}

          {/* Compact "Resume Exploration" card when Pointer Lock is released */}
          {isFps && !isPointerLocked && !isJournalOpen && (
            <div className="hud-play-prompt">
              <div className="hud-play-meta">
                <span className="hud-play-title">{copy.enterExploreTitle}</span>
                <span className="hud-play-hint">{copy.enterExploreHint}</span>
                <label className="hud-sensitivity-row">
                  <span>{copy.sensitivityLabel}</span>
                  <input
                    type="range"
                    min="0.4"
                    max="2.0"
                    step="0.1"
                    value={mouseSensitivity}
                    onChange={(e) => setMouseSensitivity(parseFloat(e.target.value))}
                    className="hud-sensitivity-slider"
                  />
                  <span className="hud-sensitivity-val">{mouseSensitivity.toFixed(1)}×</span>
                </label>
              </div>
              <button
                type="button"
                className="btn btn-green hud-play-btn"
                onClick={onRequestPlay}
              >
                {copy.enterExploreCta}
              </button>
            </div>
          )}

          {/* Bottom corner HUD row */}
          <div className="hud-footer-row">
            {isFps ? (
              <div className="hud-controls-legend" aria-hidden="true">
                <span className="legend-item">
                  <kbd className="hud-keycap">WASD</kbd>
                  <span>{copy.controlsMove}</span>
                </span>
                <span className="legend-item">
                  <kbd className="hud-keycap">Shift</kbd>
                  <span>{copy.controlsSprint}</span>
                </span>
                <span className="legend-item">
                  <kbd className="hud-keycap">Space</kbd>
                  <span>{copy.controlsJump}</span>
                </span>
                <span className="legend-item">
                  <kbd className="hud-keycap">E</kbd>
                  <span>{copy.controlsInteract}</span>
                </span>
                <span className="legend-item">
                  <kbd className="hud-keycap">Esc</kbd>
                  <span>{copy.controlsPause}</span>
                </span>
              </div>
            ) : (
              <p className="hud-hint-pill">{copy.touchHint}</p>
            )}

            {isFps && isPointerLocked && isSprinting && (
              <span className="hud-sprint-pill">{copy.sprintBadge}</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
