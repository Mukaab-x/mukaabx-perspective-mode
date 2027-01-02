import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Globe,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { ZONE_ORDER, type MukaabSiteContent } from '../data/mukaabContent'
import type { SiteCopy } from '../i18n/types'
import { useExperienceStore } from '../store/useExperienceStore'
import type { InteractiveZoneId } from '../world/constants'
import { ContactForm } from './ContactForm'

interface InfoModalProps {
  readonly zoneId: InteractiveZoneId
  readonly content: MukaabSiteContent
  readonly copy: SiteCopy
  readonly onSelectZone: (zoneId: InteractiveZoneId) => void
  readonly onToggleLocale: () => void
  readonly onPlayMiniGame?: () => void
  readonly onClose: () => void
  readonly onResumeExplore: () => void
}

export function InfoModal({
  zoneId,
  content,
  copy,
  onSelectZone,
  onToggleLocale,
  onPlayMiniGame,
  onClose,
  onResumeExplore,
}: InfoModalProps) {
  const discoveredZones = useExperienceStore((s) => s.discoveredZones)
  const controlScheme = useExperienceStore((s) => s.controlScheme)

  const entry = content.zones[zoneId]
  const currentIndex = ZONE_ORDER.indexOf(zoneId)
  const prevZone =
    ZONE_ORDER[(currentIndex - 1 + ZONE_ORDER.length) % ZONE_ORDER.length]
  const nextZone = ZONE_ORDER[(currentIndex + 1) % ZONE_ORDER.length]

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const isProject = entry.category === 'project'
  const isContact = entry.category === 'contact'

  return (
    <div
      className="info-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`info-modal-card ${isProject ? 'info-modal-project' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
      >
        {/* Top Navy Header Strip */}
        <header className="info-modal-header">
          <div className="info-modal-badge-group">
            <img
              src="/brand/logo-on-dark.png"
              alt={copy.brandName}
              className="info-modal-brand-logo"
            />
            <span className="info-modal-code">{entry.code}</span>
            <span className="info-modal-category">{entry.categoryLabel}</span>
          </div>

          <div className="info-modal-header-actions">
            <button
              type="button"
              className="info-modal-lang-btn"
              onClick={onToggleLocale}
              aria-label={copy.langToggleAria}
            >
              <Globe size={14} aria-hidden="true" />
              <span>{copy.langToggleLabel}</span>
            </button>
            <button
              type="button"
              className="info-modal-close"
              onClick={onClose}
              aria-label={copy.modalCloseAria}
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>
        </header>

        {/* Main Body */}
        <div className="info-modal-body">
          <h2 id="info-modal-title" className="info-modal-title">
            {entry.title}
          </h2>
          <p className="info-modal-subtitle">{entry.subtitle}</p>
          {entry.paragraphs.length > 0 ? (
            entry.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="info-modal-description">
                {p}
              </p>
            ))
          ) : (
            <p className="info-modal-description">{entry.description}</p>
          )}

          {entry.highlights.length > 0 && (
            <ul className="info-modal-highlights">
              {entry.highlights.map((item) => (
                <li key={item} className="info-modal-highlight-item">
                  <span className="highlight-diamond" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {zoneId === 'hq' && onPlayMiniGame && (
            <div className="game-promo">
              <img src="/game/jumping.png" alt="" />
              <div>
                <h3>{copy.langToggleLabel === 'English' ? 'تحدّي النشمي' : 'The Nashmi Challenge'}</h3>
                <p>{copy.langToggleLabel === 'English' ? 'لعبة أركيد أردنية: طِر بالشماغ الأحمر، تجاوز ١٠ أعمدة، وأثبت أنك نشمي محترف.' : 'A Jordanian arcade challenge: fly with the red shemagh, clear 10 obstacles and prove you are a pro nashmi.'}</p>
                <button type="button" className="btn btn-green" onClick={onPlayMiniGame}>
                  <Gamepad2 size={20} aria-hidden="true" />
                  <span>{copy.langToggleLabel === 'English' ? 'العب الآن' : 'Play now'}</span>
                </button>
              </div>
            </div>
          )}

          {zoneId === 'successPartners' && (
            <div className="partners-logo-grid">
              <div className="partner-logo-card partner-logo-card--dark">
                <img src="/brand/logo-qamrah.png" alt="Qamrah Pioneer" />
                <span>{content.zones.basmaTech.title === 'بصمة تك' ? 'قمرة الرائدة (الشركة الأم)' : 'Qamrah Pioneer (Parent)'}</span>
              </div>
              <div className="partner-logo-card partner-logo-card--light">
                <img src="/brand/logo-basmatech.png" alt="Basma Tech" />
                <span>{content.zones.basmaTech.title}</span>
              </div>
              <div className="partner-logo-card partner-logo-card--dark">
                <img src="/brand/logo-redpower.png" alt="Red Power" />
                <span>{content.zones.redPower.title}</span>
              </div>
              <div className="partner-logo-card partner-logo-card--light">
                <img src="/brand/logo-multaqa.png" alt="Multaqa Technology & Development Center" />
                <span>{content.zones.techDevCenter.title}</span>
              </div>
            </div>
          )}

          {isContact && (
            <div className="info-modal-contact">
              <dl className="modal-placeholder-grid">
                {content.contactSection.placeholders.map((item) => (
                  <div key={item.label} className="modal-placeholder-item">
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <ContactForm contact={content.contactSection} compact />
            </div>
          )}

          {/* Quick-jump chips to browse other landmarks smoothly */}
          <div className="info-modal-quickjump">
            <span className="quickjump-label">{copy.modalQuickJumpLabel}</span>
            <div className="quickjump-chips">
              {ZONE_ORDER.map((id) => {
                const chipEntry = content.zones[id]
                const isActive = id === zoneId
                const isDiscovered = discoveredZones.includes(id)
                return (
                  <button
                    key={id}
                    type="button"
                    className={`quickjump-chip ${isActive ? 'quickjump-chip-active' : ''}`}
                    onClick={() => onSelectZone(id)}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    {isDiscovered && (
                      <span className="chip-discovered-dot" aria-hidden="true" />
                    )}
                    <span>{chipEntry.title}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <footer className="info-modal-footer">
          <div className="modal-nav-pair">
            <button
              type="button"
              className="btn btn-ghost-dark"
              onClick={() => onSelectZone(prevZone)}
            >
              <ChevronLeft size={16} className="rtl-flip-icon" aria-hidden="true" />
              <span>{copy.modalPrevLabel}</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost-dark"
              onClick={() => onSelectZone(nextZone)}
            >
              <span>{copy.modalNextLabel}</span>
              <ChevronRight size={16} className="rtl-flip-icon" aria-hidden="true" />
            </button>
          </div>

          <div className="modal-action-pair">
            <button
              type="button"
              className="btn btn-green"
              onClick={controlScheme === 'fps' ? onResumeExplore : onClose}
            >
              <Compass size={15} aria-hidden="true" />
              <span>{copy.modalResumeLabel}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
