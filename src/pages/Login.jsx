
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, GraduationCap, Users } from '../assets/icons'
import { useApp } from '../AppContext'
import { Button } from '../components/ui'
import FormField from '../components/FormField'
import useForm from '../hooks/useForm'
import { required, email } from '../data/validators'

const RULES = {
  email: [required('Email'), email],
  password: [required('Password')],
}

export default function Login() {
  const { actions } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const fromPath = location.state?.from?.pathname

  const { form, errors, serverError, submitting, setField, submit } = useForm(
    { email: '', password: '' },
    RULES,
    async (values) => {
      const res = await actions.login(values)
      if (res.ok) navigate(fromPath || '/dashboard', { replace: true })
      return res
    }
  )

  return (
    <div className="auth-wrap login-wrap">
      <div className="login-layout">
        <aside className="login-intro">
          <span className="login-eyebrow">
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
          <div className="login-heading">
            <h1>Welcome back!</h1>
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
