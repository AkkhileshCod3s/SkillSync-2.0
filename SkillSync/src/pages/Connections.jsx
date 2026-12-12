
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import { connectionsForUser } from '../data/logic'
import { Avatar, Button } from '../components/ui'
import SkillTag from '../components/SkillTag'
import Reveal from '../components/Reveal'
import Doodle from '../components/Doodle'
import {
  LoopIcon,
  SquiggleIcon,
  StarOutlineIcon,
  SwapArrowsIcon,
} from '../components/doodleIcons'
import {
  Check,
  Clock,
  Users,
  UserRoundPlus,
  Inbox,
  Send,
  MessageCircle,
  CalendarDays,
  X,
} from 'lucide-react'

const TABS = [
  { key: 'sent', label: 'Pending Sent', icon: Send },
  { key: 'received', label: 'Pending Received', icon: Inbox },
  { key: 'accepted', label: 'Accepted', icon: Check },
]

export default function Connections() {
  const { db, currentUserId, actions } = useApp()
  const toast = useToast()

  const [tab, setTab] = useState('sent')
  const [processing, setProcessing] = useState(null)

  const uid = currentUserId
  const all = connectionsForUser(db, uid)

  const sent = all.filter(
    (c) =>
      c.status === 'pending' &&
      String(c.requester_id) === String(uid)
  )

  const received = all.filter(
    (c) =>
      c.status === 'pending' &&
      String(c.receiver_id) === String(uid)
  )

  const accepted = all.filter((c) => c.status === 'accepted')

  const counts = {
    sent: sent.length,
    received: received.length,
    accepted: accepted.length,
  }

  const rows = { sent, received, accepted }[tab]

  const partnerOf = (connection) =>
    String(connection.requester_id) === String(uid)
      ? connection.receiver
      : connection.requester

  const handle = async (id, action, message) => {
    if (processing) return

    setProcessing(id)

    try {
      const result = await action()

      if (result?.ok) {
        toast.success(message)
      } else {
        toast.error(result?.error || 'Something went wrong')
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to complete this action')
    } finally {
      setProcessing(null)
    }
  }

  const emptyContent = {
    sent: {
      icon: Send,
      title: 'No pending requests',
      description: 'Connection requests you send will appear here.',
    },
    received: {
      icon: Inbox,
      title: 'No new requests',
      description: 'When someone wants to connect with you, their request will appear here.',
    },
    accepted: {
      icon: Users,
      title: 'No connections yet',
      description: 'Accepted connections will appear here. Start exploring to find your learning partners.',
    },
  }

  const EmptyIcon = emptyContent[tab].icon

  return (
    <div className="sec sec--cream connections-page" style={{ position: 'relative' }}>
      <Doodle
        icon={LoopIcon}
        desktop={{ top: 4, right: 48, size: 38, rotate: 9 }}
        opacity={0.15}
      />

      <Doodle
        icon={SquiggleIcon}
        desktop={{ bottom: -16, left: 24, size: 44, rotate: -6 }}
        opacity={0.15}
      />

      <Doodle
        icon={StarOutlineIcon}
        desktop={{ top: '40%', left: 24, size: 28, rotate: -12 }}
        opacity={0.12}
      />

      <Doodle
        icon={SwapArrowsIcon}
        desktop={{ top: '65%', right: 32, size: 44, rotate: 7 }}
        opacity={0.13}
      />

      <main className="page section connections-content">

        {/* Page heading */}
        <Reveal>
          <header className="connections-header">
            <div>
              <span className="connections-eyebrow">YOUR NETWORK</span>
              <h1 className="page-heading">Connections</h1>
              <p className="page-sub">
                Manage your swap partners and build your learning community.
              </p>
            </div>

            <div className="connections-header__icon">
              <Users size={27} />
            </div>
          </header>
        </Reveal>

        {/* Overview cards */}
        <Reveal delay={80}>
          <div className="connections-overview">

            <div className="connections-stat">
              <div className="connections-stat__icon connections-stat__icon--sent">
                <Send size={19} />
              </div>
              <div>
                <strong>{sent.length}</strong>
                <span>Requests sent</span>
              </div>
            </div>

            <div className="connections-stat">
              <div className="connections-stat__icon connections-stat__icon--received">
                <Inbox size={19} />
              </div>
              <div>
                <strong>{received.length}</strong>
                <span>Requests received</span>
              </div>
            </div>

            <div className="connections-stat">
              <div className="connections-stat__icon connections-stat__icon--accepted">
                <Users size={19} />
              </div>
              <div>
                <strong>{accepted.length}</strong>
                <span>Connected partners</span>
              </div>
            </div>

          </div>
        </Reveal>

        {/* Tabs */}
        <Reveal delay={140}>
          <div className="connections-tabs-wrapper">
            <div className="connections-tabs" role="tablist" aria-label="Connection categories">
              {TABS.map((item) => {
                const TabIcon = item.icon
                const active = tab === item.key

                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`connections-tab ${active ? 'connections-tab--active' : ''}`}
                    onClick={() => setTab(item.key)}
                  >
                    <TabIcon size={16} />
                    <span>{item.label}</span>
                    <span className="connections-tab__count">
                      {counts[item.key]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </Reveal>

        {/* List heading */}
        <div className="connections-list-heading">
          <div>
            <h2>
              {tab === 'sent'
                ? 'Sent requests'
                : tab === 'received'
                  ? 'Received requests'
                  : 'Your learning partners'}
            </h2>
            <p>
              {tab === 'sent'
                ? 'Requests waiting for a response.'
                : tab === 'received'
                  ? 'People who want to connect with you.'
                  : 'People you are connected with.'}
            </p>
          </div>

          <span className="connections-total">
            {rows.length} {rows.length === 1 ? 'person' : 'people'}
          </span>
        </div>

        {/* Connection cards */}
        <div className="conn-list connections-list" key={tab}>

          {rows.length === 0 && (
            <Reveal>
              <div className="connections-empty">
                <div className="connections-empty__icon">
                  <EmptyIcon size={27} />
                </div>

                <h3>{emptyContent[tab].title}</h3>
                <p>{emptyContent[tab].description}</p>

                <Link to="/explore" className="btn btn--primary">
                  <UserRoundPlus size={16} />
                  Explore people
                </Link>
              </div>
            </Reveal>
          )}

          {rows.map((connection, index) => {
            const partner = partnerOf(connection)
            const busy = processing === connection.id

            return (
              <Reveal
                key={connection.id}
                delay={Math.min(index * 70, 350)}
              >
                <article className="sticky-card sticky-card--bordered conn-row connections-card">

                  {/* Partner details */}
                  <div className="connections-card__person">
                    <Link
                      to={`/profile/${partner?.id}`}
                      className="connections-card__avatar-link"
                      aria-label={`View ${partner?.name || 'user'} profile`}
                    >
                      <Avatar
                        initials={partner?.avatarInitials}
                        name={partner?.name}
                        size={54}
                      />
                    </Link>

                    <div className="conn-row__info connections-card__info">
                      <Link
                        to={`/profile/${partner?.id}`}
                        className="conn-row__name connections-card__name"
                      >
                        {partner?.name || 'Unknown user'}
                      </Link>

                      <span className="text-muted mono-label">
                        {partner?.college || 'College not specified'}
                      </span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="conn-row__skills connections-card__skills">
                    <span className="connections-card__label">
                      SKILLS THEY TEACH
                    </span>

                    <div className="tag-wrap">
                      {(partner?.teachSkills || []).length > 0 ? (
                        partner.teachSkills.slice(0, 5).map((skill) => (
                          <SkillTag
                            key={skill}
                            label={skill}
                            type="teach"
                          />
                        ))
                      ) : (
                        <span className="text-muted connections-card__no-skills">
                          No skills listed
                        </span>
                      )}

                      {(partner?.teachSkills || []).length > 5 && (
                        <span className="connections-more-skills">
                          +{partner.teachSkills.length - 5}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status */}
                  <div className="connections-card__status">
                    {tab === 'sent' && (
                      <span className="connections-status connections-status--pending">
                        <Clock size={14} />
                        Waiting
                      </span>
                    )}

                    {tab === 'received' && (
                      <span className="connections-status connections-status--received">
                        <Inbox size={14} />
                        New request
                      </span>
                    )}

                    {tab === 'accepted' && (
                      <span className="connections-status connections-status--accepted">
                        <Check size={14} />
                        Connected
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="conn-row__actions connections-card__actions">

                    {tab === 'received' && (
                      <>
                        <Button
                          variant="primary-compact"
                          disabled={busy}
                          onClick={() =>
                            handle(
                              connection.id,
                              () => actions.respondToConnection(connection.id, true),
                              'Request accepted!'
                            )
                          }
                        >
                          <Check size={15} />
                          Accept
                        </Button>

                        <Button
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            handle(
                              connection.id,
                              () => actions.respondToConnection(connection.id, false),
                              'Request declined.'
                            )
                          }
                        >
                          <X size={15} />
                          Reject
                        </Button>
                      </>
                    )}

                    {tab === 'sent' && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          handle(
                            connection.id,
                            () => actions.cancelRequest(connection.id),
                            'Request cancelled.'
                          )
                        }
                      >
                        <X size={15} />
                        Cancel request
                      </Button>
                    )}

                    {tab === 'accepted' && (
                      <>
                        <Link
                          to={`/chat/${partner?.id}`}
                          className="connections-card__link"
                        >
                          <Button variant="teal">
                            <MessageCircle size={15} />
                            Message
                          </Button>
                        </Link>

                        <Link
                          to="/sessions"
                          className="connections-card__link"
                        >
                          <Button variant="mint">
                            <CalendarDays size={15} />
                            Schedule
                          </Button>
                        </Link>
                      </>
                    )}

                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>

        {/* Bottom tip */}
        {tab === 'accepted' && accepted.length > 0 && (
          <div className="connections-tip">
            <div className="connections-tip__icon">
              <MessageCircle size={18} />
            </div>
            <p>
              Your connections are ready! Start a conversation or schedule
              a skill exchange session.
            </p>
          </div>
        )}

      </main>
    </div>
  )
}
