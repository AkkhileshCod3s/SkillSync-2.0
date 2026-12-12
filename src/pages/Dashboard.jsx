
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import {
  buildSessionRows,
  connectionsForUser,
  buildUserProfiles,
  computeMatch,
} from '../data/logic'
import SkillTag from '../components/SkillTag'
import { Avatar } from '../components/ui'
import Reveal from '../components/Reveal'
import Doodle from '../components/Doodle'
import {
  SwapArrowsIcon,
  LoopIcon,
  BookIcon,
  SquiggleIcon,
} from '../components/doodleIcons'
import {
  CalendarDays,
  ArrowUpRight,
  Users,
  UserRound,
  Sparkles,
  Compass,
  MessageCircle,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
} from 'lucide-react'

export default function Dashboard() {
  const { db, currentUserId } = useApp()

  const uid = currentUserId || (db.users[0]?.id || '1')
  const user = db.users.find((u) => String(u.id) === String(uid))

  const sessions = buildSessionRows(db, uid)

  const upcoming = sessions
    .filter(
      (session) =>
        session.status === 'upcoming' || session.status === 'scheduled'
    )
    .sort((a, b) =>
      String(a.scheduled_at || '').localeCompare(
        String(b.scheduled_at || '')
      )
    )

  const pendingReceived = connectionsForUser(db, uid).filter(
    (connection) =>
      connection.status === 'pending' &&
      String(connection.receiver_id) === String(uid)
  )

  const myProfile = buildUserProfiles(db).find(
    (profile) => String(profile.id) === String(uid)
  )

  const recommended = useMemo(
    () =>
      buildUserProfiles(db)
        .filter((profile) => String(profile.id) !== String(uid))
        .map((profile) => ({
          profile,
          match: computeMatch(db, uid, profile.id),
        }))
        .sort((a, b) => b.match.score - a.match.score)
        .slice(0, 3),
    [db, uid]
  )

  const firstSession = upcoming[0]
  const firstRequest = pendingReceived[0]

  return (
    <>
      {/* Dashboard overview */}
      <section className="sec sec--cream dashboard-main">
        <div className="page section dashboard-page">
          <Doodle
            icon={SwapArrowsIcon}
            desktop={{ top: 8, right: 40, size: 44, rotate: -6 }}
            opacity={0.15}
          />

          <Doodle
            icon={BookIcon}
            desktop={{ top: '45%', left: 6, size: 30, rotate: 9 }}
            opacity={0.12}
          />

          <Reveal delay={0}>
            <header className="dashboard-welcome">
              <div className="dashboard-welcome__content">
                <span className="dashboard-eyebrow">
                  <Sparkles size={14} />
                  YOUR SKILLSYNC SPACE
                </span>

                <h1>
                  Hey, {user?.name?.split(' ')[0] || 'there'}
                  <span className="dashboard-wave"> 👋</span>
                </h1>

                <p>
                  Here's where your swaps stand today. Keep learning,
                  sharing, and growing together.
                </p>
              </div>

              <div className="dashboard-welcome__art" aria-hidden="true">
                <div className="dashboard-welcome__art-circle">
                  <GraduationCap size={43} />
                </div>
                <span className="dashboard-welcome__spark dashboard-welcome__spark--one">
                  ✦
                </span>
                <span className="dashboard-welcome__spark dashboard-welcome__spark--two">
                  ✳
                </span>
              </div>
            </header>
          </Reveal>

          {/* Main stats */}
          <div className="dashboard-stats">
            <Reveal delay={70}>
              <article className="dashboard-stat">
                <div className="dashboard-stat__top">
                  <span className="dashboard-stat__icon dashboard-stat__icon--blue">
                    <CalendarDays size={20} />
                  </span>
                  <span className="dashboard-stat__caption">MY SCHEDULE</span>
                </div>

                <strong>{upcoming.length}</strong>
                <p>Upcoming sessions</p>

                <Link to="/sessions" className="dashboard-stat__link">
                  View schedule <ArrowUpRight size={15} />
                </Link>
              </article>
            </Reveal>

            <Reveal delay={140}>
              <article className="dashboard-stat">
                <div className="dashboard-stat__top">
                  <span className="dashboard-stat__icon dashboard-stat__icon--orange">
                    <Users size={20} />
                  </span>
                  <span className="dashboard-stat__caption">CONNECTIONS</span>
                </div>

                <strong>{pendingReceived.length}</strong>
                <p>Pending requests</p>

                <Link to="/connections" className="dashboard-stat__link">
                  Manage requests <ArrowUpRight size={15} />
                </Link>
              </article>
            </Reveal>

            <Reveal delay={210}>
              <article className="dashboard-stat">
                <div className="dashboard-stat__top">
                  <span className="dashboard-stat__icon dashboard-stat__icon--green">
                    <GraduationCap size={20} />
                  </span>
                  <span className="dashboard-stat__caption">MY PROFILE</span>
                </div>

                <strong>{myProfile?.teachSkills.length || 0}</strong>
                <p>Skills I can teach</p>

                <Link to={`/profile/${uid}`} className="dashboard-stat__link">
                  View my profile <ArrowUpRight size={15} />
                </Link>
              </article>
            </Reveal>
          </div>

          {/* Main dashboard columns */}
          <div className="dashboard-content-grid">
            <Reveal delay={180}>
              <section className="dashboard-panel dashboard-next">
                <div className="dashboard-panel__heading">
                  <div>
                    <span className="dashboard-panel__eyebrow">
                      STAY ON TRACK
                    </span>
                    <h2>Next up</h2>
                  </div>

                  <Link
                    to="/sessions"
                    className="dashboard-text-link"
                    aria-label="View all sessions"
                  >
                    View all <ArrowUpRight size={15} />
                  </Link>
                </div>

                {firstSession ? (
                  <div className="dashboard-next__session">
                    <div className="dashboard-next__icon">
                      <CalendarDays size={23} />
                    </div>

                    <div className="dashboard-next__details">
                      <span className="dashboard-next__status">
                        <span />
                        {firstSession.status === 'scheduled'
                          ? 'SCHEDULED'
                          : 'UPCOMING'}
                      </span>

                      <h3>
                        {firstSession.skillName ||
                          firstSession.skill ||
                          'Skill session'}
                      </h3>

                      <p>
                        With {firstSession.partner?.name || 'your learning partner'}
                      </p>

                      {firstSession.scheduled_at && (
                        <span className="dashboard-next__time">
                          <Clock3 size={14} />
                          {new Date(
                            firstSession.scheduled_at
                          ).toLocaleString([], {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="dashboard-inline-empty">
                    <div className="dashboard-inline-empty__icon">
                      <CalendarDays size={23} />
                    </div>
                    <div>
                      <h3>Nothing scheduled yet</h3>
                      <p>
                        Find a learning partner and plan your next skill swap.
                      </p>
                    </div>
                  </div>
                )}

                <Link
                  to="/sessions"
                  className="dashboard-panel__button"
                >
                  <CalendarDays size={16} />
                  Go to sessions
                  <ArrowUpRight size={16} />
                </Link>
              </section>
            </Reveal>

            <Reveal delay={260}>
              <section className="dashboard-panel dashboard-requests">
                <div className="dashboard-panel__heading">
                  <div>
                    <span className="dashboard-panel__eyebrow">
                      PEOPLE TO MEET
                    </span>
                    <h2>Connection requests</h2>
                  </div>

                  <span className="dashboard-request-count">
                    {pendingReceived.length}
                  </span>
                </div>

                {firstRequest ? (
                  <div className="dashboard-request-preview">
                    <Avatar
                      name={firstRequest.requester?.name || 'New user'}
                      size={48}
                    />

                    <div className="dashboard-request-preview__details">
                      <strong>
                        {firstRequest.requester?.name || 'Someone new'}
                      </strong>
                      <span>
                        {firstRequest.requester?.college || 'SkillSync member'}
                      </span>
                      <small>
                        Wants to connect with you.
                      </small>
                    </div>
                  </div>
                ) : (
                  <div className="dashboard-inline-empty">
                    <div className="dashboard-inline-empty__icon dashboard-inline-empty__icon--green">
                      <CheckCircle2 size={23} />
                    </div>
                    <div>
                      <h3>All caught up!</h3>
                      <p>You don't have any new connection requests.</p>
                    </div>
                  </div>
                )}

                <Link
                  to="/connections"
                  className="dashboard-panel__button"
                >
                  <Users size={16} />
                  Go to connections
                  <ArrowUpRight size={16} />
                </Link>
              </section>
            </Reveal>
          </div>

          {/* Recommended profiles */}
          <Reveal delay={300}>
            <section className="dashboard-recommendations">
              <div className="dashboard-section-heading">
                <div>
                  <span className="dashboard-panel__eyebrow">
                    YOUR NEXT COLLABORATION
                  </span>
                  <h2>Recommended for you</h2>
                  <p>
                    People whose skills could make a great match with yours.
                  </p>
                </div>

                <Link to="/explore" className="dashboard-text-link">
                  Explore all <ArrowUpRight size={15} />
                </Link>
              </div>

              {recommended.length > 0 ? (
                <div className="dashboard-recommendation-grid">
                  {recommended.map(({ profile, match }) => (
                    <Link
                      key={profile.id}
                      to={`/profile/${profile.id}`}
                      className="dashboard-person-card"
                    >
                      <div className="dashboard-person-card__top">
                        <Avatar name={profile.name} size={48} />

                        <span className="dashboard-match-score">
                          <Sparkles size={13} />
                          {match.score}% match
                        </span>
                      </div>

                      <div className="dashboard-person-card__identity">
                        <strong>{profile.name}</strong>
                        <span>
                          {profile.college || 'SkillSync member'}
                        </span>
                      </div>

                      <div className="dashboard-person-card__match">
                        <span>
                          {match.perfect
                            ? 'Mutual skill swap'
                            : match.mutual.length
                              ? 'Shared skills'
                              : 'Potential connection'}
                        </span>

                        {match.mutual.length > 0 ? (
                          <div className="tag-wrap">
                            {match.mutual.slice(0, 3).map((skill) => (
                              <SkillTag
                                key={skill}
                                label={skill}
                                type="teach"
                              />
                            ))}
                          </div>
                        ) : (
                          <small>
                            Explore their profile to discover their skills.
                          </small>
                        )}
                      </div>

                      <span className="dashboard-person-card__footer">
                        View profile <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="dashboard-inline-empty dashboard-inline-empty--wide">
                  <div className="dashboard-inline-empty__icon">
                    <UserRound size={23} />
                  </div>
                  <div>
                    <h3>No recommendations yet</h3>
                    <p>
                      Explore the community to discover people to learn with.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </Reveal>
        </div>
      </section>

      {/* Quick actions */}
      <section className="sec sec--black dashboard-quick-section">
        <Doodle
          icon={LoopIcon}
          desktop={{ top: 24, left: 16, size: 36, rotate: 8 }}
          opacity={0.18}
        />

        <Doodle
          icon={SquiggleIcon}
          desktop={{ bottom: 24, right: 24, size: 40, rotate: -7 }}
          opacity={0.16}
        />

        <div className="page section dashboard-quick-page">
          <Reveal delay={100}>
            <div className="dashboard-quick-heading">
              <div>
                <span className="dashboard-quick-eyebrow">
                  MAKE YOUR NEXT MOVE
                </span>
                <h2>What would you like to do?</h2>
                <p>
                  Your next learning opportunity is just one step away.
                </p>
              </div>
            </div>

            <div className="dashboard-quick-grid">
              <Link
                to="/explore"
                className="dashboard-quick-card dashboard-quick-card--mint"
              >
                <span className="dashboard-quick-card__icon">
                  <Compass size={22} />
                </span>
                <span className="dashboard-quick-card__text">
                  <strong>Explore profiles</strong>
                  <small>Find people with skills to share.</small>
                </span>
                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/connections"
                className="dashboard-quick-card dashboard-quick-card--teal"
              >
                <span className="dashboard-quick-card__icon">
                  <Users size={22} />
                </span>
                <span className="dashboard-quick-card__text">
                  <strong>Connections</strong>
                  <small>Manage your learning partners.</small>
                </span>
                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/sessions"
                className="dashboard-quick-card dashboard-quick-card--blush"
              >
                <span className="dashboard-quick-card__icon">
                  <MessageCircle size={22} />
                </span>
                <span className="dashboard-quick-card__text">
                  <strong>My sessions</strong>
                  <small>Plan and track your skill swaps.</small>
                </span>
                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/learning-plan"
                className="dashboard-quick-card dashboard-quick-card--cream"
              >
                <span className="dashboard-quick-card__icon">
                  <BookOpen size={22} />
                </span>
                <span className="dashboard-quick-card__text">
                  <strong>Learning plan</strong>
                  <small>Keep your learning goals organized.</small>
                </span>
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
