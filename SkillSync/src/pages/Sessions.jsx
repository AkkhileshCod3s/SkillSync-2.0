
import { useMemo, useState } from 'react'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import {
  buildSessionRows,
  acceptedPartners,
  userById,
  skillNameById,
} from '../data/logic'
import SessionCard from '../components/SessionCard'
import { Modal } from '../components/ui'
import {
  CalendarPlus,
  Star,
  Clock3,
  CheckCircle2,
  Users,
  CalendarDays,
  Sparkles,
  X,
} from 'lucide-react'
import './pages.css'

// Current local date/time in datetime-local input format.
const nowLocal = () => {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

export default function Sessions() {
  const { db, currentUserId, actions } = useApp()
  const toast = useToast()
  const meId = currentUserId

  const rows = useMemo(
    () => buildSessionRows(db, meId),
    [db, meId]
  )

  const partners = useMemo(
    () => acceptedPartners(db, meId),
    [db, meId]
  )

  const upcoming = rows
    .filter((session) =>
      session.status === 'scheduled' || session.status === 'upcoming'
    )
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))

  const completed = rows
    .filter((session) => session.status === 'completed')
    .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at))

  const [form, setForm] = useState({
    connectionId: '',
    skillId: '',
    scheduledAt: '',
  })

  const [reviewFor, setReviewFor] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isScheduling, setIsScheduling] = useState(false)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  const selectedPartnerSkills = useMemo(() => {
    if (!form.connectionId) return db.skills

    const entries = db.userSkills.filter(
      (entry) =>
        String(entry.user_id) === String(form.connectionId) ||
        String(entry.user_id) === String(meId)
    )

    const ids = [...new Set(entries.map((entry) => entry.skill_id))]

    return ids.map((id) => ({
      id,
      name: skillNameById(db, id),
    }))
  }, [db, form.connectionId, meId])

  const closeReview = () => {
    if (isSubmittingReview) return

    setReviewFor(null)
    setRating(0)
    setComment('')
  }

  const handleSchedule = async (event) => {
    event.preventDefault()

    if (!form.connectionId || !form.skillId || !form.scheduledAt) {
      toast.error('Pick a connection, a skill, and a time first.')
      return
    }

    if (form.scheduledAt < nowLocal()) {
      toast.error('Please pick a time in the future.')
      return
    }

    const partner = userById(db, form.connectionId)

    setIsScheduling(true)

    try {
      const res = await actions.scheduleSession({
        partnerId: form.connectionId,
        skillId: form.skillId,
        scheduledAt: form.scheduledAt,
      })

      if (!res.ok) {
        toast.error(res.error)
        return
      }

      toast.success(`Session scheduled with ${partner?.name || 'partner'}!`)

      setForm({
        connectionId: '',
        skillId: '',
        scheduledAt: '',
      })
    } catch (error) {
      toast.error(error?.message || 'Unable to schedule the session.')
    } finally {
      setIsScheduling(false)
    }
  }

  const submitReview = async (event) => {
    event.preventDefault()

    if (!rating) {
      toast.error('Pick a star rating first.')
      return
    }

    setIsSubmittingReview(true)

    try {
      const res = await actions.submitReview({
        sessionId: reviewFor.id,
        revieweeId: reviewFor.partner.id,
        rating,
        comment: comment.trim(),
      })

      if (!res.ok) {
        toast.error(res.error)
        return
      }

      setReviewFor(null)
      setRating(0)
      setComment('')

      toast.success('Review submitted — thanks!')
    } catch (error) {
      toast.error(error?.message || 'Unable to submit your review.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  const handleComplete = async (id) => {
    try {
      const res = await actions.completeSession(id)

      if (res.ok) {
        toast.success('Session marked complete. Leave a review!')
      } else {
        toast.error(res.error)
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to update this session.')
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this session?')) return

    try {
      const res = await actions.cancelSession(id)

      if (res.ok) {
        toast.success('Session cancelled.')
      } else {
        toast.error(res.error)
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to cancel this session.')
    }
  }

  return (
    <main className="sessions-page">
      {/* Page heading */}
      <header className="sessions-heading">
        <div className="sessions-heading__content">
          <span className="sessions-eyebrow">
            <Sparkles size={14} />
            LEARN TOGETHER
          </span>

          <h1>My Sessions</h1>

          <p>
            Plan your skill swaps, meet your learning partners, and track
            your progress along the way.
          </p>
        </div>

        <div className="sessions-heading__icon" aria-hidden="true">
          <CalendarDays size={34} />
        </div>
      </header>

      {/* Overview cards */}
      <section className="sessions-overview" aria-label="Session overview">
        <article className="sessions-stat">
          <div className="sessions-stat__icon sessions-stat__icon--blue">
            <CalendarDays size={20} />
          </div>
          <div>
            <span className="sessions-stat__label">Total sessions</span>
            <strong className="sessions-stat__value">{rows.length}</strong>
          </div>
        </article>

        <article className="sessions-stat">
          <div className="sessions-stat__icon sessions-stat__icon--orange">
            <Clock3 size={20} />
          </div>
          <div>
            <span className="sessions-stat__label">Upcoming</span>
            <strong className="sessions-stat__value">{upcoming.length}</strong>
          </div>
        </article>

        <article className="sessions-stat">
          <div className="sessions-stat__icon sessions-stat__icon--green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="sessions-stat__label">Completed</span>
            <strong className="sessions-stat__value">{completed.length}</strong>
          </div>
        </article>

        <article className="sessions-stat">
          <div className="sessions-stat__icon sessions-stat__icon--purple">
            <Users size={20} />
          </div>
          <div>
            <span className="sessions-stat__label">Connections</span>
            <strong className="sessions-stat__value">{partners.length}</strong>
          </div>
        </article>
      </section>

      {/* Scheduling form */}
      <section className="sessions-schedule">
        <div className="sessions-schedule__intro">
          <div className="sessions-section-icon">
            <CalendarPlus size={21} />
          </div>

          <div>
            <span className="sessions-section-kicker">MAKE IT HAPPEN</span>
            <h2>Schedule a session</h2>
            <p>
              Choose a learning partner, pick a skill, and set a convenient time.
            </p>
          </div>
        </div>

        <form className="sessions-form" onSubmit={handleSchedule}>
          <div className="sessions-form__grid">
            <div className="sessions-field">
              <label htmlFor="session-partner">Your connection</label>
              <select
                id="session-partner"
                className="select"
                value={form.connectionId}
                onChange={(event) =>
                  setForm({
                    ...form,
                    connectionId: event.target.value,
                    skillId: '',
                  })
                }
                disabled={partners.length === 0 || isScheduling}
                required
              >
                <option value="">Choose a partner...</option>

                {partners.map(({ partner }) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.name} ({partner.college})
                  </option>
                ))}
              </select>
              <span className="sessions-field__hint">
                Select an accepted connection.
              </span>
            </div>

            <div className="sessions-field">
              <label htmlFor="session-skill">Skill to practice</label>
              <select
                id="session-skill"
                className="select"
                value={form.skillId}
                onChange={(event) =>
                  setForm({ ...form, skillId: event.target.value })
                }
                disabled={isScheduling}
                required
              >
                <option value="">Choose a skill...</option>

                {selectedPartnerSkills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
              <span className="sessions-field__hint">
                Pick the skill for your session.
              </span>
            </div>

            <div className="sessions-field">
              <label htmlFor="session-datetime">Date and time</label>
              <input
                id="session-datetime"
                type="datetime-local"
                min={nowLocal()}
                className="input"
                value={form.scheduledAt}
                onChange={(event) =>
                  setForm({ ...form, scheduledAt: event.target.value })
                }
                disabled={isScheduling}
                required
              />
              <span className="sessions-field__hint">
                Choose a future date and time.
              </span>
            </div>
          </div>

          <div className="sessions-form__footer">
            {partners.length === 0 ? (
              <p className="sessions-no-partners">
                <Users size={17} />
                Accept a connection first to schedule a session.
              </p>
            ) : (
              <span className="sessions-form__note">
                <CheckCircle2 size={15} />
                Only accepted connections can be selected.
              </span>
            )}

            <button
              type="submit"
              className="btn btn--primary sessions-submit"
              disabled={partners.length === 0 || isScheduling}
            >
              <CalendarPlus size={17} />
              {isScheduling ? 'Scheduling...' : 'Schedule session'}
            </button>
          </div>
        </form>
      </section>

      {/* Upcoming sessions */}
      <section className="sessions-section">
        <div className="sessions-section__heading">
          <div>
            <span className="sessions-section-kicker">WHAT'S NEXT</span>
            <h2>Upcoming sessions</h2>
            <p>Your scheduled learning meetups.</p>
          </div>

          <span className="sessions-count sessions-count--upcoming">
            {upcoming.length} {upcoming.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {upcoming.length === 0 ? (
          <div className="sessions-empty">
            <div className="sessions-empty__icon">
              <CalendarDays size={26} />
            </div>
            <h3>No upcoming sessions</h3>
            <p>
              Your calendar is clear. Schedule a session with a connection
              to get started.
            </p>
          </div>
        ) : (
          <div className="sessions-list">
            {upcoming.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onMarkComplete={handleComplete}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </section>

      {/* Completed sessions */}
      <section className="sessions-section sessions-section--completed">
        <div className="sessions-section__heading">
          <div>
            <span className="sessions-section-kicker">YOUR PROGRESS</span>
            <h2>Completed sessions</h2>
            <p>Look back at the skills you have practiced.</p>
          </div>

          <span className="sessions-count sessions-count--completed">
            {completed.length} {completed.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {completed.length === 0 ? (
          <div className="sessions-empty">
            <div className="sessions-empty__icon sessions-empty__icon--green">
              <CheckCircle2 size={26} />
            </div>
            <h3>No completed sessions yet</h3>
            <p>
              Once you finish a session, it will appear here.
            </p>
          </div>
        ) : (
          <div className="sessions-list">
            {completed.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onOpenReview={(selectedSession) => {
                  setReviewFor(selectedSession)
                  setRating(5)
                  setComment('')
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Review modal */}
      <Modal
        open={Boolean(reviewFor)}
        onClose={closeReview}
        title=""
      >
        {reviewFor && (
          <form className="sessions-review" onSubmit={submitReview}>
            <div className="sessions-review__top">
              <div className="sessions-review__icon">
                <Star size={23} />
              </div>

              <button
                type="button"
                className="sessions-review__close"
                onClick={closeReview}
                aria-label="Close review"
                disabled={isSubmittingReview}
              >
                <X size={19} />
              </button>
            </div>

            <span className="sessions-section-kicker">SHARE YOUR EXPERIENCE</span>
            <h2>How was your session?</h2>
            <p className="sessions-review__description">
              Your feedback helps your learning partner and the SkillSync community.
            </p>

            <div className="sessions-review__skill">
              <span>SESSION SKILL</span>
              <strong>{reviewFor.skill}</strong>
              <small>with {reviewFor.partner.name}</small>
            </div>

            <div className="sessions-field sessions-rating-field">
              <label id="session-rating-label">Your rating</label>

              <div
                className="sessions-star-picker"
                role="group"
                aria-labelledby="session-rating-label"
              >
                {[1, 2, 3, 4, 5].map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={
                      number <= rating
                        ? 'sessions-star sessions-star--active'
                        : 'sessions-star'
                    }
                    onClick={() => setRating(number)}
                    aria-label={`${number} stars`}
                    aria-pressed={rating === number}
                    disabled={isSubmittingReview}
                  >
                    <Star
                      size={29}
                      fill={number <= rating ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
              </div>

              <span className="sessions-field__hint">
                {rating ? `${rating} out of 5 stars` : 'Select your rating'}
              </span>
            </div>

            <div className="sessions-field">
              <label htmlFor="session-review-comment">
                Your feedback <span>(optional)</span>
              </label>

              <textarea
                id="session-review-comment"
                className="textarea sessions-review__textarea"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="What did you learn? How was the experience?"
                rows={4}
                disabled={isSubmittingReview}
              />
            </div>

            <div className="sessions-review__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={closeReview}
                disabled={isSubmittingReview}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn--primary"
                disabled={isSubmittingReview || !rating}
              >
                <Star size={16} />
                {isSubmittingReview ? 'Submitting...' : 'Submit review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  )
}
