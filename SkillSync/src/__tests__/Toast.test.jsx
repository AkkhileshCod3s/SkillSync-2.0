import { render, screen, act } from '@testing-library/react'
import { ToastProvider, useToast } from '../ToastContext'

function Demo() {
  const toast = useToast()
  return <button onClick={() => toast.success('Saved!')}>go</button>
}

describe('ToastProvider', () => {
  it('shows a toast and removes it after 3 seconds', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Demo />
      </ToastProvider>
    )
    act(() => screen.getByText('go').click())
    expect(screen.getByText('Saved!')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(3100))
    expect(screen.queryByText('Saved!')).toBeNull()
    vi.useRealTimers()
  })
})
