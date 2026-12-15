import { render, screen, fireEvent } from '@testing-library/react'
import Select from '../components/Select'

const OPTIONS = [
  { value: '', label: 'All levels' },
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Advanced', label: 'Advanced' },
]

function setup(overrides = {}) {
  const onChange = vi.fn()
  render(
    <Select
      value=""
      onChange={onChange}
      options={OPTIONS}
      placeholder="All levels"
      aria-label="Filter by level"
      {...overrides}
    />
  )
  return { onChange, trigger: screen.getByRole('button', { name: 'Filter by level' }) }
}

describe('Select dropdown', () => {
  it('opens on click and shows themed options', () => {
    const { trigger } = setup()

    fireEvent.click(trigger)

    const list = screen.getByRole('listbox')
    expect(list).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('selects an option, calls onChange with its value and closes', () => {
    const { onChange, trigger } = setup()

    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('option', { name: 'Advanced' }))

    expect(onChange).toHaveBeenCalledWith('Advanced')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('supports keyboard: ArrowDown opens, Enter selects', () => {
    const { onChange, trigger } = setup()

    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    fireEvent.keyDown(trigger, { key: 'Enter' })

    expect(onChange).toHaveBeenCalledWith('Beginner')
  })

  it('closes on Escape and on outside click', () => {
    const { trigger } = setup()

    fireEvent.click(trigger)
    fireEvent.keyDown(trigger, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.click(trigger)
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('shows the selected label and marks the option selected', () => {
    setup({ value: 'Advanced' })

    expect(screen.getByRole('button', { name: 'Filter by level' })).toHaveTextContent('Advanced')

    fireEvent.click(screen.getByRole('button', { name: 'Filter by level' }))
    expect(screen.getByRole('option', { name: 'Advanced' })).toHaveAttribute('aria-selected', 'true')
  })

  it('does not open when disabled', () => {
    const { trigger } = setup({ disabled: true })

    fireEvent.click(trigger)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})