
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, GraduationCap, Sparkles, Users } from 'lucide-react'
import { useApp } from '../AppContext'
import { Button } from '../components/ui'
import FormField from '../components/FormField'
import { validate, required, email } from '../data/validators'
import logoMark from '../assets/logo-icon.png'
import './Auth.css'

const RULES = {
  email: [required('Email'), email],
  password: [required('Password')],
}

export default function Login() {
  const { actions } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fromPath = location.state?.from?.pathname

  const setField = (name) => (e) => {
    const value = e.target.value

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((current) => ({
        ...current,
        [name]: '',
      }))
    }

    if (serverError) setServerError('')
  }

  const submit = async (e) => {
    e.preventDefault()

    if (submitting) return

    setServerError('')

    const found = validate(form, RULES)
    setErrors(found)

    if (Object.keys(found).length > 0) return

    setSubmitting(true)

    try {
      const res = await actions.login({
        email: form.email.trim(),
        password: form.password,
      })

      if (!res?.ok) {
        setServerError(res?.error || 'Invalid email or password.')
        return
      }

      navigate(fromPath || '/dashboard', { replace: true })
    } catch (error) {
      setServerError(
        error?.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-wrap login-wrap">
      <div className="login-layout">
        <aside className="login-intro">
          <span className="login-eyebrow">
            <Sparkles size={15} />
            WELCOME TO SKILLSYNC
          </span>

          <h2>
            Keep learning.
            <span> Keep growing.</span>
          </h2>

          <p>
            Your next skill exchange is just one step away.
            Connect with students, share what you know and discover
            something new every day.
          </p>

          <div className="login-highlight">
            <div className="login-highlight__icon">
              <GraduationCap size={23} />
            </div>
            <div>
              <strong>Knowledge grows when shared.</strong>
              <span>Learn together. Achieve more together.</span>
            </div>
          </div>

          <div className="login-community">
            <Users size={17} />
            <span>Your learning community is waiting.</span>
          </div>
        </aside>

        <section className="card auth-card login-card">
          <div className="auth-card__brand">
            <span className="auth-card__logo">
              <img src={logoMark} alt="" />
            </span>
            <span>SkillSync</span>
          </div>

          <div className="login-heading">
            <span className="login-step">YOUR SPACE AWAITS</span>
            <h1>Welcome back!</h1>
            <p className="muted">
              Log in to manage your skill swaps and upcoming sessions.
            </p>
          </div>

          {fromPath && (
            <div className="auth-card__hint login-hint">
              Please log in to access{' '}
              <strong>{fromPath.replace(/^\/+/, '')}</strong>.
            </div>
          )}

          {serverError && (
            <div className="alert alert--error" role="alert" aria-live="polite">
              {serverError}
            </div>
          )}

          <form onSubmit={submit} className="stack login-form" noValidate>
            <FormField
              id="email"
              label="Email address"
              type="email"
              value={form.email}
              onChange={setField('email')}
              placeholder="you@chitkara.edu.in"
              error={errors.email}
              autoComplete="email"
              required
            />

            <FormField
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={setField('password')}
              placeholder="Enter your password"
              error={errors.password}
              autoComplete="current-password"
              required
            />

            <Button
              type="submit"
              variant="primary"
              arrow
              disabled={submitting}
              className="login-submit"
            >
              {submitting ? 'Logging in...' : 'Log in to SkillSync'}
            </Button>
          </form>

          <div className="auth-card__foot login-footer">
            New to SkillSync?{' '}
            <Link to="/signup" state={location.state}>
              Create an account <ArrowRight size={14} />
            </Link>
          </div>

          <p className="login-privacy">
            Your skills journey continues right where you left off.
          </p>
        </section>
      </div>
    </div>
  )
}
