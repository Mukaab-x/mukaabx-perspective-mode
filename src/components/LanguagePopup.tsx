import type { Locale } from '../i18n/types'

interface LanguagePopupProps {
  readonly onSelectLanguage: (locale: Locale) => void
}

export function LanguagePopup({ onSelectLanguage }: LanguagePopupProps) {
  return (
    <div className="lang-popup-backdrop" role="dialog" aria-modal="true" aria-label="Select Language / اختر اللغة">
      <div className="lang-popup-card">
        <img
          src="/brand/logo-on-dark.png"
          alt="Mukaab X — مكعب X"
          className="lang-popup-logo"
        />

        <div className="lang-popup-heading-group">
          <p className="lang-popup-title-ar" dir="rtl" lang="ar">
            اختر لغتك للدخول إلى عالم مكعب X
          </p>
          <p className="lang-popup-title-en" dir="ltr" lang="en">
            Choose your language to enter Mukaab X
          </p>
        </div>

        <div className="lang-popup-actions" dir="ltr">
          <button
            type="button"
            className="btn lang-popup-btn lang-popup-btn--en"
            onClick={() => onSelectLanguage('en')}
          >
            <span className="lang-popup-btn-label">English</span>
          </button>

          <button
            type="button"
            className="btn lang-popup-btn lang-popup-btn--ar"
            dir="rtl"
            onClick={() => onSelectLanguage('ar')}
          >
            <span className="lang-popup-btn-label">العربية</span>
          </button>
        </div>
      </div>
    </div>
  )
}
