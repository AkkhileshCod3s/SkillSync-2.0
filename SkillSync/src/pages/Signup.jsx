
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react'
import { useApp } from '../AppContext'
import { Button } from '../components/ui'
import FormField from '../components/FormField'
import { validate, required, email, minLength } from '../data/validators'
import logoMark from '../assets/logo-icon.png'
import './Auth.css'

const RULES = {
  name: [required('Name')],
  email: [required('Email'), email],
  password: [required('Password'), minLength(6)],
}

export default function Signup() {
  const { actions } = useApp()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (name) => (e) => {
    const value = e.target.value

    setForm((current) => ({ ...current, [name]: value }))

    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: '' }))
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
      const res = await actions.signUp({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        college: form.college.trim(),
      })

      if (!res?.ok) {
        setServerError(res?.error || 'Failed to create account. Please try again.')
        return
      }

      navigate('/profile-setup')
    } catch (error) {
      setServerError(
        error?.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-wrap signup-wrap">
      <div className="signup-layout">
        <aside className="signup-intro">
          <span className="signup-eyebrow">
            <Sparkles size={15} />
            LEARN. TEACH. CONNECT.
          </span>

          <h2>
            Your skills have
            <span> more value </span>
            when shared.
          </h2>

          <p>
            Join a community where students exchange knowledge,
            learn from each other and grow together.
          </p>

          <div className="signup-benefits">
            <div className="signup-benefit">
              <span className="signup-benefit__icon">
                <GraduationCap size={20} />
              </span>
              <div>
                <strong>Learn something new</strong>
                <small>Find people who can teach you.</small>
              </div>
            </div>

            <div className="signup-benefit">
              <span className="signup-benefit__icon">
                <ArrowRight size={20} />
              </span>
              <div>
                <strong>Share your expertise</strong>
                <small>Turn your skills into opportunities.</small>
              </div>
            </div>

            <div className="signup-benefit">
              <span className="signup-benefit__icon">
                <ShieldCheck size={20} />
              </span>
              <div>
                <strong>Build meaningful connections</strong>
                <small>Grow alongside fellow learners.</small>
              </div>
            </div>
          </div>
        </aside>

        <section className="card auth-card signup-card">
          <div className="auth-card__brand">
            <span className="auth-card__logo">
              <img src={logoMark} alt="" />
            </span>
            <span>SkillSync</span>
          </div>

          <div className="signup-heading">
            <span className="signup-step">GET STARTED</span>
            <h1>Create your account</h1>
            <p className="muted">
              A few details and you're ready to start exchanging skills.
            </p>
          </div>

          {serverError && (
            <div className="alert alert--error" role="alert" aria-live="polite">
              {serverError}
            </div>
          )}

          <form onSubmit={submit} className="stack signup-form" noValidate>
            <FormField
              id="name"
              label="Full name"
              type="text"
              value={form.name}
              onChange={setField('name')}
              placeholder="Aman Kapoor"
              error={errors.name}
              autoComplete="name"
              required
            />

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
              id="college"
              label="College / Campus"
              type="text"
              value={form.college}
              onChange={setField('college')}
              placeholder="Your college name (optional)"
              autoComplete="organization"
            />

            <FormField
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={setField('password')}
              placeholder="At least 6 characters"
              error={errors.password}
              autoComplete="new-password"
              required
            />

            <div className="signup-password-note">
              <ShieldCheck size={15} />
              Use a password with at least 6 characters.
            </div>

            <Button
              type="submit"
              variant="primary"
              arrow
              disabled={submitting}
              className="signup-submit"
            >
              {submitting ? 'Creating account...' : 'Continue to profile setup'}
            </Button>
          </form>

          <div className="auth-card__foot signup-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </div>

          <p className="signup-terms">
            By creating an account, you agree to use SkillSync respectfully
            and responsibly.
          </p>
        </section>
      </div>
    </div>
  )
}
