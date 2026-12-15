
import { useMemo, useState } from 'react'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import useAction from '../hooks/useAction'
import {
  buildSessionRows,
  acceptedPartners,
  userById,
  skillNameById,
} from '../data/logic'
import SessionCard from '../components/SessionCard'
import Select from '../components/Select'
import { Modal } from '../components/ui'
import {
  CalendarPlus,
  Star,
  Clock3,
  CheckCircle2,
  Users,
  CalendarDays,
  X,
} from '../assets/icons'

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
    date: '',
    time: '',
  })

  const [reviewFor, setReviewFor] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')

  const { busy: isScheduling, run: runSchedule } = useAction()
  const { busy: isSubmittingReview, run: runReview } = useAction()
  const { run: runSession } = useAction()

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

    const scheduledAt =
      form.date && form.time ? `${form.date}T${form.time}` : ''

    if (!form.connectionId || !form.skillId || !scheduledAt) {
      toast.error('Pick a connection, a skill, and a time first.')
      return
    }

    if (scheduledAt < nowLocal()) {
      toast.error('Please pick a time in the future.')
      return
    }

    const partner = userById(db, form.connectionId)

    const res = await runSchedule(
      () =>
        actions.scheduleSession({
          partnerId: form.connectionId,
          skillId: form.skillId,
          scheduledAt,
        }),
      `Session scheduled with ${partner?.name || 'partner'}!`
    )

    if (res?.ok) {
      setForm({ connectionId: '', skillId: '', date: '', time: '' })
    }
  }

  const submitReview = async (event) => {
    event.preventDefault()

    if (!rating) {
      toast.error('Pick a star rating first.')
      return
    }

    const res = await runReview(
      () =>
        actions.submitReview({
          sessionId: reviewFor.id,
          revieweeId: reviewFor.partner.id,
          rating,
          comment: comment.trim(),
        }),
      'Review submitted — thanks!'
    )

    if (res?.ok) {
      setReviewFor(null)
      setRating(0)
      setComment('')
    }
  }

  const handleComplete = (id) =>
    runSession(() => actions.completeSession(id), 'Session marked complete. Leave a review!')

  const handleCancel = (id) => {
    if (!window.confirm('Cancel this session?')) return
    runSession(() => actions.cancelSession(id), 'Session cancelled.')
  }

  return (
    <main className="sessions-page">
      {/* Page heading */}
      <header className="sessions-heading">
        <div className="sessions-heading__content">
          <span className="sessions-eyebrow">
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
              <Select
                id="session-partner"
                value={form.connectionId}
                onChange={(connectionId) =>
                  setForm({ ...form, connectionId, skillId: '' })
                }
                placeholder="Choose a partner..."
                options={partners.map(({ partner }) => ({
                  value: partner.id,
                  label: `${partner.name} (${partner.college})`,
                }))}
                disabled={partners.length === 0 || isScheduling}
              />
              <span className="sessions-field__hint">
                Select an accepted connection.
              </span>
            </div>

            <div className="sessions-field">
              <label htmlFor="session-skill">Skill to practice</label>
              <Select
                id="session-skill"
                value={form.skillId}
                onChange={(skillId) => setForm({ ...form, skillId })}
                placeholder="Choose a skill..."
                options={selectedPartnerSkills.map((skill) => ({
                  value: skill.id,
                  label: skill.name,
                }))}
                disabled={isScheduling}
              />
              <span className="sessions-field__hint">
                Pick the skill for your session.
              </span>
            </div>

            <div className="sessions-field">
              <label htmlFor="session-date">Date and time</label>
              <div className="sessions-datetime">
                <div className="sessions-datetime__field">
                  <CalendarDays size={16} aria-hidden="true" />
                  <input
                    id="session-date"
                    type="date"
                    className="input"
                    min={nowLocal().slice(0, 10)}
                    value={form.date}
                    onChange={(event) =>
                      setForm({ ...form, date: event.target.value })
                    }
                    onClick={(event) => event.target.showPicker?.()}
                    disabled={isScheduling}
                    required
                  />
                </div>

                <div className="sessions-datetime__field">
                  <Clock3 size={16} aria-hidden="true" />
                  <input
                    id="session-time"
                    type="time"
                    className="input"
                    value={form.time}
                    onChange={(event) =>
                      setForm({ ...form, time: event.target.value })
                    }
                    onClick={(event) => event.target.showPicker?.()}
                    disabled={isScheduling}
                    required
                  />
                </div>
              </div>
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
                {isSubmittingReview ? 'Submitting...' : 'Submit review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  )
}
