import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from '../assets/icons'

// Custom dropdown so the option list matches the site theme
// (native <select> popups are styled by the OS, not CSS).
export default function Select({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  'aria-label': ariaLabel,
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const listRef = useRef(null)
  const autoId = useId()
  const triggerId = id || autoId

  const selected = options.find(
    (option) => String(option.value) === String(value)
  )

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active])

  const openList = () => {
    if (disabled) return
    const index = options.findIndex(
      (option) => String(option.value) === String(value)
    )
    setActive(index >= 0 ? index : 0)
    setOpen(true)
  }

  const choose = (option) => {
    onChange(option.value)
    setOpen(false)
  }

  const onKeyDown = (event) => {
    if (disabled) return

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openList()
      }
      return
    }

    if (event.key === 'Escape' || event.key === 'Tab') {
      setOpen(false)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(index + 1, options.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (options[active]) choose(options[active])
    }
  }

  return (
    <div className="select-root" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        type="button"
        id={triggerId}
        className={`select select__trigger ${
          open ? 'select__trigger--open' : ''
        }`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-activedescendant={
          open ? `${triggerId}-option-${active}` : undefined
        }
        onClick={() => (open ? setOpen(false) : openList())}
      >
        <span className={selected ? 'select__value' : 'select__placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <ul
          className="select__panel"
          role="listbox"
          ref={listRef}
          aria-label={ariaLabel}
        >
          {options.map((option, index) => {
            const isSelected = String(option.value) === String(value)

            return (
              <li
                key={option.value}
                id={`${triggerId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                className={`select__option ${
                  isSelected ? 'select__option--selected' : ''
                } ${index === active ? 'select__option--active' : ''}`}
                onPointerEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                <span>{option.label}</span>
                {isSelected && <Check size={15} aria-hidden="true" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}