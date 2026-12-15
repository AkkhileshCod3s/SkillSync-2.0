
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight, Star, CalendarDays, Trophy } from '../assets/icons'
import { api } from '../api'
import { useApp } from '../AppContext'
import useAsync from '../hooks/useAsync'
import { Avatar, Stars } from '../components/ui'
import Reveal from '../components/Reveal'
import Doodle from '../components/Doodle'
import { LeaderboardContentSkeleton, Sk } from '../components/PageSkeleton'
import {
  StarOutlineIcon,
  LoopIcon,
  SquiggleIcon,
} from '../components/doodleIcons'

const TABS = [
  { key: 'rating', label: 'Top rated', description: 'Highest-rated teachers', icon: Star },
  { key: 'sessions', label: 'Most sessions', description: 'Most completed sessions', icon: CalendarDays },
]

const RANK_LABELS = ['1st', '2nd', '3rd']

export default function Leaderboard() {
  const { currentUserId } = useApp()
  const { data, loading, error } = useAsync(() => api.getLeaderboard(), [])
  const [tab, setTab] = useState('rating')

  const isMe = (person) =>
    currentUserId != null && String(person.user_id) === String(currentUserId)

  const rows = useMemo(() => {
    const list = [...(data || [])]

    if (tab === 'sessions') {
      return list.sort(
        (a, b) =>
          Number(b.sessions_completed || 0) -
            Number(a.sessions_completed || 0) ||
          a.name.localeCompare(b.name)
      )
    }

    return list.sort(
      (a, b) =>
        Number(a.rank_no || 0) - Number(b.rank_no || 0) ||
        a.name.localeCompare(b.name)
    )
  }, [data, tab])

  const topThree = rows.slice(0, 3)

  return (
    <main className="sec sec--cream leaderboard-page">
      <Doodle
        icon={StarOutlineIcon}
        desktop={{ top: 12, right: 38, size: 38, rotate: 8 }}
        opacity={0.14}
      />

      <Doodle
        icon={LoopIcon}
        desktop={{ top: '42%', left: 18, size: 34, rotate: -8 }}
        opacity={0.12}
      />

      <Doodle
        icon={SquiggleIcon}
        desktop={{ bottom: 20, right: 22, size: 42, rotate: 7 }}
        opacity={0.13}
      />

      <div className="page page--narrow section leaderboard-content">
        <Reveal delay={0}>
          <header className="leaderboard-header">
            <div>
              <span className="leaderboard-eyebrow">
                SKILLSYNC COMMUNITY
              </span>
              <h1 className="page-heading">Leaderboard</h1>
              <p className="page-sub">
                Celebrating the most helpful teachers and active learners.
              </p>
            </div>

            <div className="leaderboard-header__side">
              <div className="leaderboard-header__icon" aria-hidden="true">
                <Trophy size={26} />
              </div>

              <div className="leaderboard-total">
                <span className="leaderboard-total__number">
                  {loading ? (
                    <Sk width={36} height={26} className="sk-inline-count" />
                  ) : (
                    rows.length
                  )}
                </span>
                <span className="leaderboard-total__label">
                  Ranked learners
                </span>
              </div>
            </div>
          </header>
        </Reveal>

        <Reveal delay={80}>
          <div className="leaderboard-tabs" role="tablist" aria-label="Leaderboard categories">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                className={`tab-btn leaderboard-tab ${
                  tab === item.key ? 'tab-btn--active' : ''
                }`}
                onClick={() => setTab(item.key)}
              >
                <item.icon size={15} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="leaderboard-category">
          <div>
            <h2>{tab === 'rating' ? 'Top rated teachers' : 'Most active learners'}</h2>
            <p>
              {TABS.find((item) => item.key === tab)?.description}
            </p>
          </div>

          <span className="leaderboard-category__count">
            {loading ? (
              <Sk width={76} height={18} variant="pill" className="sk-inline-count" />
            ) : (
              `${rows.length} learners`
            )}
          </span>
        </div>

        {loading && <LeaderboardContentSkeleton />}

        {!loading && error && (
          <div className="leaderboard-state leaderboard-state--error" role="alert">
            <span className="leaderboard-state__icon">!</span>
            <h3>Couldn't load the leaderboard</h3>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <div className="leaderboard-state">
            <span className="leaderboard-state__icon"><Sparkles size="1em" /></span>
            <h3>No rankings yet</h3>
            <p>
              No completed sessions yet. Start sharing your skills to appear
              on the leaderboard!
            </p>
            <Link to="/explore" className="leaderboard-empty-link">
              Explore learners <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}

        {!loading && !error && rows.length > 0 && (
          <>
            {topThree.length > 0 && (
              <section className="leaderboard-top">
                <div className="leaderboard-top__grid">
                  {topThree.map((person, index) => (
                    <Reveal
                      key={person.user_id}
                      delay={index * 100}
                      className={`leaderboard-top-slot leaderboard-top-slot--${index + 1}`}
                    >
                      <article
                        className={`leaderboard-top-card leaderboard-top-card--${index + 1} ${
                          isMe(person) ? 'leaderboard-top-card--me' : ''
                        }`}
                      >
                        <span className="leaderboard-top-card__rank">
                          {RANK_LABELS[index]}
                        </span>

                        <Link
                          to={`/profile/${person.user_id}`}
                          className="leaderboard-top-card__profile"
                        >
                          <Avatar name={person.name} size={index === 0 ? 68 : 58} />
                          <strong>
                            {person.name}
                            {isMe(person) && (
                              <span className="leaderboard-you">You</span>
                            )}
                          </strong>
                        </Link>

                        <span className="leaderboard-top-card__college">
                          {person.college || 'College not specified'}
                        </span>

                        <div className="leaderboard-top-card__rating">
                          <Stars value={Number(person.rating_avg) || 0} />
                          <strong>
                            {person.rating_avg != null
                              ? Number(person.rating_avg).toFixed(1)
                              : '—'}
                          </strong>
                        </div>

                        <span className="leaderboard-top-card__sessions">
                          {person.sessions_completed || 0} sessions completed
                        </span>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            <section className="leaderboard-rankings">
              <div className="leaderboard-rankings__heading">
                <h2>Full rankings</h2>
                <span>Rank · Learner · Performance</span>
              </div>

              <ol className="leader-list leaderboard-list">
                {rows.map((person, index) => {
                  const rank =
                    tab === 'rating'
                      ? person.rank_no
                      : index + 1

                  return (
                    <li
                      key={person.user_id}
                      className={`card leader-row leaderboard-row ${
                        index < 3 ? `leaderboard-row--top-${index + 1}` : ''
                      } ${isMe(person) ? 'leaderboard-row--me' : ''}`}
                    >
                      <span className="leader-row__rank leaderboard-row__rank">
                        {rank}
                      </span>

                      <Avatar name={person.name} size={46} />

                      <div className="leader-row__info leaderboard-row__info">
                        <Link to={`/profile/${person.user_id}`}>
                          {person.name}
                          {isMe(person) && (
                            <span className="leaderboard-you">You</span>
                          )}
                        </Link>
                        <span className="muted">
                          {person.college || 'College not specified'}
                        </span>
                      </div>

                      <div className="leader-row__stats leaderboard-row__stats">
                        <div className="leaderboard-row__rating">
                          <Stars value={Number(person.rating_avg) || 0} size={13} />
                          <strong>
                            {person.rating_avg != null
                              ? Number(person.rating_avg).toFixed(1)
                              : '—'}
                          </strong>
                        </div>

                        <span className="leaderboard-row__sessions">
                          {person.sessions_completed || 0}
                          <span> sessions</span>
                        </span>
                      </div>

                      <Link
                        to={`/profile/${person.user_id}`}
                        className="leaderboard-row__view"
                        aria-label={`View ${person.name}'s profile`}
                      >
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
