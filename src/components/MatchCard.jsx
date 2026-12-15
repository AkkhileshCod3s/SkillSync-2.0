
import { Link } from 'react-router-dom'
import {
  ArrowLeftRight,
  Check,
  Clock,
  UserPlus,
} from '../assets/icons'

import { Avatar, Stars } from './ui'
import SkillTag from './SkillTag'

export default function MatchCard({
  profile,
  match,
  relation,
  onConnect,
  onAccept,
}) {
  if (!profile) return null

  const ratingValue = Math.max(0, Math.min(5, profile.rating || 0))

  const renderSkills = (list, variant, highlightedSkills = []) => {
    if (list.length === 0) {
      return <span className="muted">None listed</span>
    }

    return list.map((skill) => (
      <SkillTag
        key={skill.id}
        name={skill.name}
        variant={variant}
        highlight={highlightedSkills.includes(skill.name)}
      />
    ))
  }

  const renderAction = () => {
    if (relation?.status === 'accepted') {
      return (
        <span className="pill pill--ok">
          <Check size={14} aria-hidden="true" />
          Connected
        </span>
      )
    }

    if (relation?.status === 'pending' && relation.direction === 'outgoing') {
      return (
        <span className="pill pill--wait">
          <Clock size={14} aria-hidden="true" />
          Requested
        </span>
      )
    }

    if (relation?.status === 'pending' && relation.direction === 'incoming') {
      return (
        <button
          type="button"
          className="btn btn-primary btn-primary--compact"
          onClick={() => onAccept?.(relation.id)}
          disabled={!onAccept}
        >
          Accept request
        </button>
      )
    }

    if (relation?.status === 'rejected') {
      return <span className="pill">Declined</span>
    }

    return (
      <button
        type="button"
        className="btn btn-primary btn-primary--compact"
        onClick={() => onConnect?.(profile.id)}
        disabled={!onConnect}
      >
        <UserPlus size={15} aria-hidden="true" />
        Connect
      </button>
    )
  }

  return (
    <article className="card match-card">
      {/* Profile header */}
      <div className="match-card__top">
        <div className="match-card__who">
          <Avatar
            name={profile.name}
            size={46}
          />

          <div>
            <div className="match-card__name">
              <Link to={`/profile/${profile.id}`}>
                {profile.name || 'SkillSync Member'}
              </Link>

              {match?.perfect && (
                <span
                  className="match-card__swap"
                  title="Mutual skill swap"
                >
                  <ArrowLeftRight
                    size={13}
                    aria-hidden="true"
                  />
                  Mutual swap
                </span>
              )}
            </div>

            <div className="match-card__meta">
              {[profile.college, profile.level]
                .filter(Boolean)
                .join(' · ') || 'Student'}
            </div>
          </div>
        </div>

        {match && Number.isFinite(Number(match.score)) && (
          <div
            className="match-card__score"
            title="Skill compatibility"
            aria-label={`Skill compatibility ${match.score}%`}
          >
            {match.score}%
          </div>
        )}
      </div>

      {/* Bio */}
      <p className="match-card__bio">
        {profile.bio || 'This member has not added a bio yet.'}
      </p>

      {/* Skills */}
      <div className="match-card__skills">
        <div>
          <span className="match-card__label">
            Can teach
          </span>

          <div className="tag-row">
            {renderSkills(
              profile.skills.teach,
              'teach',
              match?.iLearnFromThem || []
            )}
          </div>
        </div>

        <div>
          <span className="match-card__label">
            Wants to learn
          </span>

          <div className="tag-row">
            {renderSkills(
              profile.skills.learn,
              'learn',
              match?.iTeachThem || []
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="match-card__foot">
        <div className="match-card__rating">
          <Stars value={ratingValue} />

          <span>{ratingValue.toFixed(1)}</span>

          <span className="muted">
            ({profile.sessionsCount} sessions)
          </span>
        </div>

        {renderAction()}
      </div>
    </article>
  )
}
