import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from '../assets/icons'
import { api } from '../api'
import useAsync from '../hooks/useAsync'

// Bell icon in the navbar. The rows come from the "notifications" table,
// which is filled automatically by AFTER INSERT / AFTER UPDATE triggers in the database.
export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const navigate = useNavigate()

  // fetch now, then again every 15 seconds
  const { data, reload } = useAsync(() => api.getNotifications(), [], 15000)
  const items = data || []
  const unread = items.filter((n) => !n.is_read).length

  // close the dropdown when the user clicks outside of it
  useEffect(() => {
    if (!open) return undefined
    const onOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [open])

  const markAllRead = async () => {
    await api.markNotificationsRead()
    reload()
  }

  const openItem = (n) => {
    setOpen(false)
    navigate(n.link)
  }

  return (
    <div className="bell" ref={boxRef}>
      <button
        type="button"
        className="bell__btn"
        aria-label={`Notifications (${unread} unread)`}
        onClick={() => setOpen(!open)}
      >
        <Bell size={18} />
        {unread > 0 && <span className="bell__badge">{unread}</span>}
      </button>

      {open && (
        <div className="bell__panel card">
          <div className="bell__head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="muted bell__empty">You are all caught up.</p>
          ) : (
            <ul className="bell__list">
              {items.map((n) => (
                <li key={n.notification_id}>
                  <button
                    type="button"
                    className={`bell__item ${n.is_read ? '' : 'bell__item--new'}`}
                    onClick={() => openItem(n)}
                  >
                    <span>{n.message}</span>
                    <small className="muted">{new Date(n.created_at).toLocaleString()}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
