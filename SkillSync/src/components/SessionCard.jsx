
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Share2,
  Sparkles,
  Video,
  XCircle,
} from 'lucide-react'

import { Avatar, Stars } from './ui'

import './components.css'

export function formatWhen(iso) {
  if (!iso) return 'Date not available'

  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) {
    return 'Date not available'
  }

  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getSafeMeetingLink(link) {
  if (!link) return null

  try {
    const url = new URL(link)

    if (!['https:', 'http:'].includes(url.protocol)) {
      return null
    }

    return url.href
  } catch {
    return null
  }
}

export default function SessionCard({
  session,
  onMarkComplete,
  onOpenReview,
  onCancel,
}) {
  const [busyAction, setBusyAction] = useState('')

  if (!session) return null

  const isCompleted = session.status === 'completed'
  const isCancelled =
    session.status === 'cancelled' ||
    session.status === 'canceled'

  const partner = session.partner || {
    id: '',
    name: 'Peer',
    college: '',
  }

  const skillName = session.skill || session.skillName || 'Skill session'

  const meetingLink = getSafeMeetingLink(session.meeting_link)

  const review = session.myReview

  const handleAction = async (action, callback) => {
    if (!callback || busyAction) return

    try {
      setBusyAction(action)
      await callback(session.id)
    } finally {
      setBusyAction('')
    }
  }

  return (
    <article className="card session-card">

      {/* Session information */}
      <div className="session-card__main">

        <Link
          to={partner.id ? `/profile/${partner.id}` : '#'}
          className="session-card__avatar-link"
          aria-label={`View ${partner.name}'s profile`}
          onClick={(event) => {
            if (!partner.id) event.preventDefault()
          }}
        >
          <Avatar
            name={partner.name}
            size={46}
          />
        </Link>

        <div className="session-card__info">

          <div className="session-card__title">
            <span className="session-card__skill">
              {skillName}
            </span>

            <span className="muted">with</span>

            {partner.id ? (
              <Link
                to={`/profile/${partner.id}`}
                className="session-card__partner"
              >
                {partner.name}
              </Link>
            ) : (
              <span className="session-card__partner">
                {partner.name}
              </span>
            )}
          </div>

          <div className="session-card__when">
            <Calendar size={15} aria-hidden="true" />

            <time dateTime={session.scheduled_at || undefined}>
              {formatWhen(session.scheduled_at)}
            </time>

            {partner.college && (
              <>
                <span className="dot" aria-hidden="true">·</span>
                <span>{partner.college}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Session actions and status */}
      <div className="session-card__right">

        {isCompleted ? (
          <>
            <span className="pill pill--ok">
              <CheckCircle2 size={14} aria-hidden="true" />
              Completed
            </span>

            {review ? (
              <div
                className="session-card__reviewed"
                title={review.comment || 'Review submitted'}
              >
                <Stars value={review.rating} />
                <span>Reviewed</span>
              </div>
            ) : (
              onOpenReview && (
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onOpenReview(session)}
                  disabled={Boolean(busyAction)}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  Leave review
                </button>
              )
            )}
          </>
        ) : isCancelled ? (
          <span className="pill session-card__cancelled">
            <XCircle size={14} aria-hidden="true" />
            Cancelled
          </span>
        ) : (
          <>
            <span className="pill pill--wait">
              <Clock size={14} aria-hidden="true" />
              Scheduled
            </span>

            {meetingLink && (
              <>
                <a
                  className="btn btn--primary btn--sm"
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Video size={14} aria-hidden="true" />
                  Join meeting
                </a>

                <a
                  className="btn btn--outline btn--sm"
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Join our SkillSync session: ${meetingLink}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Share2 size={14} aria-hidden="true" />
                  WhatsApp
                </a>
              </>
            )}

            {onMarkComplete && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() =>
                  handleAction('complete', onMarkComplete)
                }
                disabled={Boolean(busyAction)}
              >
                {busyAction === 'complete'
                  ? 'Updating...'
                  : 'Mark complete'}
              </button>
            )}

            {onCancel && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() =>
                  handleAction('cancel', onCancel)
                }
                disabled={Boolean(busyAction)}
              >
                {busyAction === 'cancel'
                  ? 'Cancelling...'
                  : 'Cancel'}
              </button>
            )}
          </>
        )}
      </div>
    </article>
  )
}
