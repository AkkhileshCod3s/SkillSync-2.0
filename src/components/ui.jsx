
import { useEffect } from 'react'
import { Wrench, Star, X, ArrowRight } from '../assets/icons'

export function Button({
  variant = 'primary',
  arrow = false,
  className = '',
  children,
  ...rest
}) {
  const variants = {
    primary: 'btn btn-primary',
    'primary-compact': 'btn btn-primary btn-primary--compact',
    outline: 'btn btn-outline',
    mint: 'btn btn-pastel--mint',
    teal: 'btn btn-pastel--teal',
    blush: 'btn btn-pastel--blush',
  }

  const buttonClass = variants[variant] || variants.primary

  return (
    <button
      className={`${buttonClass} ${className}`.trim()}
      {...rest}
    >
      {arrow && <ArrowRight size={16} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function TaglineBadge({
  icon = <Wrench size={16} />,
  children,
}) {
  return (
    <span className="tagline-badge">
      {icon}
      {children}
    </span>
  )
}

export function ProgressBar({ value = 0 }) {
  const percentage = Math.max(
    0,
    Math.min(100, Math.round(Number(value) || 0))
  )

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="progress-fill"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export function Avatar({
  initials,
  name = '',
  size,
  mint = false,
}) {
  const text =
    initials ||
    (name
      ? name
          .split(' ')
          .filter(Boolean)
          .map((word) => word[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'SS')

  const style = size
    ? {
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${Math.max(12, Math.floor(size * 0.38))}px`,
        lineHeight: `${size}px`,
      }
    : undefined

  return (
    <div
      className={`avatar ${mint ? 'avatar--mint' : ''}`}
      style={style}
      aria-label={name || 'User avatar'}
    >
      {text}
    </div>
  )
}

export function Stars({ value = 0, size = 14 }) {
  const rating = Math.max(
    0,
    Math.min(5, Number(value) || 0)
  )

  const rounded = Math.round(rating)

  return (
    <span
      className="stars"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((number) => (
        <Star
          key={number}
          size={size}
          fill={number <= rounded ? 'currentColor' : 'none'}
          strokeWidth={2}
        />
      ))}
    </span>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
}) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        {title && (
          <div className="modal-header">
            <h3 id="modal-title">{title}</h3>

            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        )}

        <div className="modal-content">
          {children}
        </div>
      </div>
    </div>
  )
}
