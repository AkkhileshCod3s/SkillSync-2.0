
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import {
  computeMatch,
  connectionBetween,
  reviewsForUser,
  skillsForUser,
  userById,
} from '../data/logic'
import { Avatar, Stars } from '../components/ui'
import SkillTag from '../components/SkillTag'
import {
  ArrowLeftRight,
  Check,
  Clock,
  Edit3,
  Plus,
  UserPlus,
  GraduationCap,
  BookOpen,
  Star,
  Building2,
  CalendarDays,
  Sparkles,
  Save,
  X,
  MessageSquareText,
  ArrowLeft,
} from 'lucide-react'

export default function Profile() {
  const { id: paramId } = useParams()
  const { db, currentUserId, actions } = useApp()
  const toast = useToast()

  const meId = currentUserId
  const id = paramId || meId
  const isMe = String(id) === String(meId)

  const user = userById(db, id)

  const skills = useMemo(
    () => (user ? skillsForUser(db, id) : { teach: [], learn: [] }),
    [db, id, user]
  )

  const reviews = useMemo(
    () => (user ? reviewsForUser(db, id) : []),
    [db, id, user]
  )

  const match = useMemo(
    () => (!isMe && user ? computeMatch(db, meId, id) : null),
    [db, id, isMe, meId, user]
  )

  const rel = useMemo(
    () => (!isMe && user ? connectionBetween(db, meId, id) : null),
    [db, id, isMe, meId, user]
  )

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [connectionBusy, setConnectionBusy] = useState(false)

  if (!user) {
    return (
      <main className="profile-page">
        <section className="profile-not-found">
          <div className="profile-not-found__icon">
            <UserPlus size={28} />
          </div>
          <h1>Profile not found</h1>
          <p>
            This profile may no longer exist or the link may be incorrect.
          </p>
          <Link to="/explore" className="btn btn--primary">
            <ArrowLeft size={16} />
            Back to Explore
          </Link>
        </section>
      </main>
    )
  }

  const startEdit = () => {
    setForm({
      name: user.name || '',
      bio: user.bio || '',
      college: user.college || '',
      level: user.level || 'Beginner',
      availability: user.availability || 'Flexible',
      teachInput: '',
      learnInput: '',
    })
    setEditing(true)
  }

  const cancelEdit = () => {
    if (saving) return
    setEditing(false)
    setForm(null)
  }

  const saveEdit = async (event) => {
    event.preventDefault()

    if (!form.name.trim()) {
      toast.error('Please enter your name.')
      return
    }

    setSaving(true)

    try {
      const saved = await actions.saveProfileFields({
        name: form.name.trim(),
        bio: form.bio.trim(),
        college: form.college.trim(),
        level: form.level,
        availability: form.availability,
      })

      if (!saved.ok) {
        toast.error(saved.error)
        return
      }

      const newSkills = [
        form.teachInput,
        form.learnInput,
      ].flatMap((value, index) =>
        value
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean)
          .map((skill) => ({
            skill,
            type: index === 0 ? 'teach' : 'learn',
          }))
      )

      for (const item of newSkills) {
        const result = await actions.addSkill(item.skill, item.type)

        if (!result.ok) {
          toast.error(result.error || `Could not add ${item.skill}.`)
        }
      }

      setEditing(false)
      setForm(null)
      toast.success('Profile updated successfully.')
    } catch (error) {
      toast.error(error?.message || 'Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleConnect = async () => {
    setConnectionBusy(true)

    try {
      const result = await actions.requestConnection(id)

      if (result.ok) {
        toast.success(`Connection request sent to ${user.name}.`)
      } else {
        toast.error(result.error || 'Failed to send connection request.')
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to send connection request.')
    } finally {
      setConnectionBusy(false)
    }
  }

  const handleAccept = async () => {
    setConnectionBusy(true)

    try {
      const result = await actions.respondToConnection(rel.id, true)

      if (result.ok) {
        toast.success('Connection request accepted.')
      } else {
        toast.error(result.error || 'Unable to accept the request.')
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to accept the request.')
    } finally {
      setConnectionBusy(false)
    }
  }

  const renderConnect = () => {
    if (isMe) {
      return (
        <button
          type="button"
          className="btn btn--outline profile-edit-button"
          onClick={editing ? cancelEdit : startEdit}
          disabled={saving}
        >
          {editing ? <X size={16} /> : <Edit3 size={16} />}
          {editing ? 'Cancel editing' : 'Edit profile'}
        </button>
      )
    }

    if (!meId) {
      return (
        <Link to="/login" className="btn btn--primary">
          <UserPlus size={16} />
          Log in to connect
        </Link>
      )
    }

    if (!rel) {
      return (
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleConnect}
          disabled={connectionBusy}
        >
          <UserPlus size={16} />
          {connectionBusy ? 'Sending...' : 'Connect'}
        </button>
      )
    }

    if (rel.status === 'accepted') {
      return (
        <span className="pill pill--ok profile-status-pill">
          <Check size={15} />
          Connected
        </span>
      )
    }

    if (
      rel.status === 'pending' &&
      String(rel.requester_id) === String(meId)
    ) {
      return (
        <span className="pill pill--wait profile-status-pill">
          <Clock size={15} />
          Request sent
        </span>
      )
    }

    if (rel.status === 'pending') {
      return (
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleAccept}
          disabled={connectionBusy}
        >
          <Check size={16} />
          {connectionBusy ? 'Accepting...' : 'Accept request'}
        </button>
      )
    }

    return <span className="pill profile-status-pill">Request declined</span>
  }

  const userRating = Number(user.rating ?? user.ratingAvg ?? 0)
  const sessionsCount = Number(
    user.sessionsCount ?? user.sessionsCompleted ?? 0
  )

  return (
    <main className="profile-page">
      {/* Profile hero */}
      <section className="profile-hero">
        <div className="profile-hero__top">
          <span className="profile-eyebrow">
            <Sparkles size={14} />
            SKILLSYNC MEMBER
          </span>

          {match?.perfect && (
            <span className="profile-mutual-badge">
              <ArrowLeftRight size={14} />
              Mutual skill swap
            </span>
          )}
        </div>

        <div className="profile-hero__main">
          <div className="profile-identity">
            <Avatar name={user.name} size={88} />

            <div className="profile-identity__details">
              <h1>{user.name}</h1>

              <div className="profile-meta">
                {user.college && (
                  <span>
                    <Building2 size={15} />
                    {user.college}
                  </span>
                )}

                {user.level && (
                  <span>
                    <GraduationCap size={15} />
                    {user.level}
                  </span>
                )}

                {user.availability && (
                  <span>
                    <CalendarDays size={15} />
                    {user.availability}
                  </span>
                )}
              </div>

              <div className="profile-rating">
                <Stars value={userRating} />
                <strong>
                  {userRating > 0 ? userRating.toFixed(1) : 'New member'}
                </strong>
                <span>{sessionsCount} sessions</span>

                {match && (
                  <span className="profile-match-score">
                    {match.score}% match
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="profile-hero__action">
            {renderConnect()}
          </div>
        </div>

        {match && match.mutual.length > 0 && (
          <div className="profile-match-note">
            <Sparkles size={16} />
            <span>
              You have {match.mutual.length} skill match
              {match.mutual.length === 1 ? '' : 'es'} with {user.name}.
            </span>
          </div>
        )}
      </section>

      {/* Edit profile form */}
      {editing && form ? (
        <form className="profile-edit-card" onSubmit={saveEdit}>
          <div className="profile-section-heading">
            <div>
              <span className="profile-section-kicker">YOUR DETAILS</span>
              <h2>Edit your profile</h2>
              <p>Keep your information up to date.</p>
            </div>
            <span className="profile-edit-heading-icon">
              <Edit3 size={21} />
            </span>
          </div>

          <div className="profile-form-grid">
            <div className="field profile-field">
              <label htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                className="input"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
                disabled={saving}
              />
            </div>

            <div className="field profile-field">
              <label htmlFor="profile-college">College / University</label>
              <input
                id="profile-college"
                className="input"
                value={form.college}
                onChange={(event) =>
                  setForm({ ...form, college: event.target.value })
                }
                disabled={saving}
              />
            </div>

            <div className="field profile-field">
              <label htmlFor="profile-level">Skill level</label>
              <select
                id="profile-level"
                className="select"
                value={form.level}
                onChange={(event) =>
                  setForm({ ...form, level: event.target.value })
                }
                disabled={saving}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>

            <div className="field profile-field">
              <label htmlFor="profile-availability">Availability</label>
              <select
                id="profile-availability"
                className="select"
                value={form.availability}
                onChange={(event) =>
                  setForm({ ...form, availability: event.target.value })
                }
                disabled={saving}
              >
                <option>Flexible</option>
                <option>Weekday evenings</option>
                <option>Weekends</option>
              </select>
            </div>
          </div>

          <div className="field profile-field">
            <label htmlFor="profile-bio">About you</label>
            <textarea
              id="profile-bio"
              className="textarea"
              rows={4}
              value={form.bio}
              onChange={(event) =>
                setForm({ ...form, bio: event.target.value })
              }
              placeholder="Tell others about yourself and what you enjoy learning..."
              disabled={saving}
            />
          </div>

          <div className="profile-form-divider" />

          <div className="profile-form-grid">
            <div className="field profile-field">
              <label htmlFor="profile-teach-skills">
                Skills you can teach
              </label>
              <input
                id="profile-teach-skills"
                className="input"
                value={form.teachInput}
                onChange={(event) =>
                  setForm({ ...form, teachInput: event.target.value })
                }
                placeholder="e.g. Docker, Redis"
                disabled={saving}
              />
              <small>Separate multiple skills with commas.</small>
            </div>

            <div className="field profile-field">
              <label htmlFor="profile-learn-skills">
                Skills you want to learn
              </label>
              <input
                id="profile-learn-skills"
                className="input"
                value={form.learnInput}
                onChange={(event) =>
                  setForm({ ...form, learnInput: event.target.value })
                }
                placeholder="e.g. Public Speaking"
                disabled={saving}
              />
              <small>Separate multiple skills with commas.</small>
            </div>
          </div>

          <div className="profile-edit-actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={cancelEdit}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* About */}
          <section className="profile-content-card">
            <div className="profile-section-heading">
              <div>
                <span className="profile-section-kicker">GET TO KNOW THEM</span>
                <h2>About</h2>
              </div>
              <span className="profile-section-icon">
                <MessageSquareText size={20} />
              </span>
            </div>

            <p className="profile-bio-text">
              {user.bio || 'This member has not added a bio yet.'}
            </p>
          </section>

          {/* Skills */}
          <div className="profile-skills-grid">
            <section className="profile-content-card profile-skill-card">
              <div className="profile-section-heading">
                <div>
                  <span className="profile-section-kicker">SHARE KNOWLEDGE</span>
                  <h2>Can teach</h2>
                </div>
                <span className="profile-skill-icon profile-skill-icon--teach">
                  <GraduationCap size={21} />
                </span>
              </div>

              <div className="profile-skill-list">
                {skills.teach.length === 0 ? (
                  <p className="profile-empty-copy">
                    No teaching skills listed yet.
                  </p>
                ) : (
                  skills.teach.map((skill) => (
                    <SkillTag
                      key={skill.id}
                      name={skill.name}
                      variant="teach"
                      onRemove={
                        isMe
                          ? () => actions.removeSkill(skill.id)
                          : undefined
                      }
                    />
                  ))
                )}
              </div>

              {isMe && (
                <button
                  type="button"
                  className="profile-add-skill"
                  onClick={startEdit}
                >
                  <Plus size={15} />
                  Add teaching skills
                </button>
              )}
            </section>

            <section className="profile-content-card profile-skill-card">
              <div className="profile-section-heading">
                <div>
                  <span className="profile-section-kicker">KEEP GROWING</span>
                  <h2>Wants to learn</h2>
                </div>
                <span className="profile-skill-icon profile-skill-icon--learn">
                  <BookOpen size={21} />
                </span>
              </div>

              <div className="profile-skill-list">
                {skills.learn.length === 0 ? (
                  <p className="profile-empty-copy">
                    No learning goals listed yet.
                  </p>
                ) : (
                  skills.learn.map((skill) => (
                    <SkillTag
                      key={skill.id}
                      name={skill.name}
                      variant="learn"
                      onRemove={
                        isMe
                          ? () => actions.removeSkill(skill.id)
                          : undefined
                      }
                    />
                  ))
                )}
              </div>

              {isMe && (
                <button
                  type="button"
                  className="profile-add-skill"
                  onClick={startEdit}
                >
                  <Plus size={15} />
                  Add learning goals
                </button>
              )}
            </section>
          </div>
        </>
      )}

      {/* Reviews */}
      <section className="profile-reviews-section">
        <div className="profile-section-heading profile-reviews-heading">
          <div>
            <span className="profile-section-kicker">COMMUNITY FEEDBACK</span>
            <h2>Reviews</h2>
            <p>What other learners say about this member.</p>
          </div>

          <span className="profile-review-count">
            <Star size={15} />
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="profile-reviews-empty">
            <div className="profile-reviews-empty__icon">
              <Star size={24} />
            </div>
            <h3>No reviews yet</h3>
            <p>Reviews will appear here after completed learning sessions.</p>
          </div>
        ) : (
          <div className="profile-reviews-list">
            {reviews.map((review) => (
              <article key={review.id} className="profile-review-card">
                <div className="profile-review-card__top">
                  <div className="profile-review-author">
                    <Avatar name={review.reviewer.name} size={42} />

                    <div>
                      <Link
                        to={`/profile/${review.reviewer.id}`}
                        className="profile-review-author__name"
                      >
                        {review.reviewer.name}
                      </Link>
                      <span className="profile-review-date">
                        {review.created_at}
                      </span>
                    </div>
                  </div>

                  <Stars value={review.rating} />
                </div>

                {review.comment && (
                  <p className="profile-review-comment">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
