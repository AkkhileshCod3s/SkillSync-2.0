import { render, screen } from '@testing-library/react'
import FormField from '../components/FormField'

describe('<FormField />', () => {
  it('shows the label and no error by default', () => {
    render(<FormField id="email" label="Email" />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows the error message and marks the input invalid', () => {
    render(<FormField id="email" label="Email" error="Enter a valid email address" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address')
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('<FormField /> password toggle', () => {
  it('hides the password by default and shows it when the eye button is clicked', async () => {
    const { fireEvent } = await import('@testing-library/react')
    render(<FormField id="pw" label="Password" type="password" defaultValue="secret1" />)
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input).toHaveAttribute('type', 'text')

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('does not add an eye button to normal fields', () => {
    render(<FormField id="email" label="Email" type="email" />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})