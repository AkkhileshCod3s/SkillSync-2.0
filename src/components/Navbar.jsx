
import { useEffect, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useApp } from '../AppContext'
import { Button } from './ui'
import NotificationBell from './NotificationBell'
import { Sk } from './PageSkeleton'

import logoNavbar from '../assets/logo-navbar.png'

export function LogoMark({ size = 32 }) {
  return (
    <img
      src={logoNavbar}
      alt="SkillSync"
      width={size}
      height={size}
    />
  )
}

export default function Navbar() {
  const { db, currentUserId, loading, actions } = useApp()

  const [open, setOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const headerRef = useRef(null)

  const user = currentUserId
    ? db.users.find((u) => u.id === currentUserId)
    : null

  // Navigation links based on authentication
  const links = [
    ...(user
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/explore', label: 'Explore' },
          { to: '/connections', label: 'Connections' },
          { to: '/sessions', label: 'Sessions' },
          { to: '/chat', label: 'Messages' },
          { to: '/leaderboard', label: 'Leaderboard' },
        ]
      : [
          { to: '/explore', label: 'Explore' },
          { to: '/leaderboard', label: 'Leaderboard' },
        ]),
  ]

  // Close mobile menu whenever route changes
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Close menu when clicking outside
  useEffect(() => {
    if (!open) return

    const handleOutsideClick = (event) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      )
    }
  }, [open])

  // Close menu using Escape key
  useEffect(() => {
    if (!open) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const handleLogout = async () => {
    await actions.logout()
    setOpen(false)
    navigate('/')
  }

  const closeMenu = () => {
    setOpen(false)
  }

  const renderNavigationLinks = () =>
    links.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        end={link.to === '/dashboard' || link.to === '/explore'}
        className={({ isActive }) =>
          `nav__link ${isActive ? 'nav__link--active' : ''}`
        }
        onClick={closeMenu}
      >
        {link.label}
      </NavLink>
    ))

  return (
    <header className="nav-wrap" ref={headerRef}>
      <nav className="nav" aria-label="Main navigation">

        {/* Logo */}
        <Link
          to="/"
          className="nav__logo"
          onClick={closeMenu}
          aria-label="SkillSync home"
        >
          <img
            src={logoNavbar}
            alt="SkillSync"
            className="nav__logo-img"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="nav__links" aria-hidden={loading || undefined}>
          {loading ? (
            <div className="sk-row sk-nav-links">
              <Sk className="sk-nav-link" variant="pill" />
              <Sk className="sk-nav-link" variant="pill" />
              <Sk className="sk-nav-link" variant="pill" />
              <Sk className="sk-nav-link" variant="pill" />
            </div>
          ) : (
            renderNavigationLinks()
          )}
        </div>

        {/* Desktop authentication actions */}
        <div className="nav__auth">
          {loading ? (
            <div className="sk-row" aria-hidden="true">
              <Sk className="sk-nav-pill" variant="circle" />
              <Sk className="sk-nav-btn" variant="pill" />
            </div>
          ) : user ? (
            <>
              <NotificationBell />

              <Link
                to={`/profile/${user.id}`}
                className={`nav__link ${
                  location.pathname === `/profile/${user.id}`
                    ? 'nav__link--active'
                    : ''
                }`}
              >
                My Profile
              </Link>

              <Button
                type="button"
                variant="outline"
                onClick={handleLogout}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button type="button" variant="outline">
                  Log in
                </Button>
              </Link>

              <Link to="/signup">
                <Button
                  type="button"
                  variant="primary-compact"
                  arrow
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="nav__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="nav-mobile-menu"
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? '✕' : '☰'}
        </button>
      </nav>

      {/* Mobile navigation */}
      {open && (
        <div
          className="nav-mobile"
          id="nav-mobile-menu"
        >
          {loading ? (
            <div className="sk-col" aria-hidden="true">
              <Sk width="75%" height={36} variant="pill" />
              <Sk width="65%" height={36} variant="pill" />
              <Sk width="70%" height={36} variant="pill" />
              <Sk width="100%" height={42} variant="pill" />
            </div>
          ) : (
            <>
              {renderNavigationLinks()}

              {user ? (
                <>
                  <Link
                    to={`/profile/${user.id}`}
                    className="nav__link"
                    onClick={closeMenu}
                  >
                    My Profile
                  </Link>

                  <button
                    type="button"
                    className="nav__link nav-mobile__logout"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <div className="nav-mobile__auth">
                  <Link to="/login" onClick={closeMenu}>
                    <Button variant="outline" block>
                      Log in
                    </Button>
                  </Link>

                  <Link to="/signup" onClick={closeMenu}>
                    <Button variant="primary" block arrow>
                      Sign up
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </header>
  )
}
