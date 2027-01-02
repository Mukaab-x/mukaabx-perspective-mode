import { CheckCircle2, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { MukaabSiteContent } from '../data/mukaabContent'

interface ContactFormProps {
  readonly contact: MukaabSiteContent['contactSection']
  readonly compact?: boolean
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactForm({ contact, compact = false }: ContactFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanMessage = message.trim()

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setError(contact.validationError)
      return
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError(contact.emailError)
      return
    }

    setError(null)
    setSubmitted(true)
  }

  const handleReset = () => {
    setName('')
    setEmail('')
    setTopic('')
    setMessage('')
    setError(null)
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <div className="contact-confirmation" role="status" aria-live="polite">
        <div className="confirmation-icon-wrap" aria-hidden="true">
          <CheckCircle2 size={24} strokeWidth={2} />
        </div>
        <h4 className="confirmation-title">{contact.confirmationTitle}</h4>
        <p className="confirmation-body">{contact.confirmationBody}</p>
        <button
          type="button"
          className="btn btn-ghost-dark"
          onClick={handleReset}
        >
          {contact.sendAnotherLabel}
        </button>
      </div>
    )
  }

  return (
    <form
      className={`contact-form ${compact ? 'contact-form-compact' : ''}`}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="contact-form-row">
        <label className="form-field">
          <span className="form-label">{contact.nameLabel}</span>
          <input
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={contact.namePlaceholder}
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">{contact.emailLabel}</span>
          <input
            type="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={contact.emailPlaceholder}
            required
          />
        </label>
      </div>

      <label className="form-field">
        <span className="form-label">{contact.topicLabel}</span>
        <input
          type="text"
          className="form-input"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={contact.topicPlaceholder}
        />
      </label>

      <label className="form-field">
        <span className="form-label">{contact.messageLabel}</span>
        <textarea
          className="form-input form-textarea"
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={contact.messagePlaceholder}
          required
        />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-green form-submit">
        <Send size={15} className="rtl-flip-icon" aria-hidden="true" />
        <span>{contact.submitLabel}</span>
      </button>
    </form>
  )
}
