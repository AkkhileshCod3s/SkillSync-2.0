import { useState } from 'react'
import { Eye, EyeOff } from '../assets/icons'

export default function FormField({
  id,
  label,
  error,
  type = 'text',
  className = '',
  'aria-describedby': ariaDescribedBy,
  ...inputProps
}) {
  const [visible, setVisible] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword && visible ? 'text' : type
  const errorId = `${id}-error`

  const describedBy = [
    ariaDescribedBy,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  const inputClassName = [
    'input',
    error ? 'input--error' : '',
    isPassword ? 'input--has-toggle' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`field ${error ? 'field--invalid' : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>

      <div className={isPassword ? 'password-wrap' : undefined}>
        <input
          {...inputProps}
          id={id}
          type={inputType}
          className={inputClassName}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />

        {isPassword && (
          <button
            type="button"
            className="password-toggle"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            aria-controls={id}
          >
            {visible ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <span
          id={errorId}
          className="field__error"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  )
}
