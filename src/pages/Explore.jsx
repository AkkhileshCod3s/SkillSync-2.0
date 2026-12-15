
import { useMemo, useState } from 'react'
import { Search } from '../assets/icons'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import useAction from '../hooks/useAction'
import {
  buildUserProfiles,
  computeMatch,
  connectionBetween,
  filterProfiles,
  uniqueValues,
} from '../data/logic'
import useDebounce from '../hooks/useDebounce'
import MatchCard from '../components/MatchCard'
import Select from '../components/Select'
import { Button } from '../components/ui'
import Reveal from '../components/Reveal'
import Doodle from '../components/Doodle'
import {
  StarOutlineIcon,
  SquiggleIcon,
  LoopIcon,
  LightbulbIcon,
} from '../components/doodleIcons'

const PAGE_SIZE = 6
const EMPTY_FILTERS = {
  skill: '',
  level: '',
  availability: '',
  college: '',
}

export default function Explore() {
  const { db, currentUserId, actions } = useApp()
  const toast = useToast()
  const { run } = useAction()

  const profiles = useMemo(() => buildUserProfiles(db), [db])

  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('match')
  const [visible, setVisible] = useState(PAGE_SIZE)

  const debouncedSkill = useDebounce(filters.skill, 300)

  const levels = uniqueValues(profiles, 'level')
  const availabilities = uniqueValues(profiles, 'availability')
  const colleges = uniqueValues(profiles, 'college')

  const rows = useMemo(() => {
    const others = profiles.filter(
      (profile) => String(profile.id) !== String(currentUserId)
    )

    const filtered = filterProfiles(others, {
      skill: debouncedSkill,
      level: filters.level,
      availability: filters.availability,
      college: filters.college,
    })

    const withMatch = filtered.map((profile) => ({
      profile,
      match: currentUserId
        ? computeMatch(db, currentUserId, profile.id)
        : null,
    }))

    withMatch.sort((a, b) => {
      if (sort === 'name') {
        return a.profile.name.localeCompare(b.profile.name)
      }

      if (sort === 'rating') {
        return (b.profile.ratingAvg || 0) - (a.profile.ratingAvg || 0)
      }

      return (b.match?.score || 0) - (a.match?.score || 0)
    })

    return withMatch
  }, [
    db,
    profiles,
    currentUserId,
    debouncedSkill,
    filters.level,
    filters.availability,
    filters.college,
    sort,
  ])

  const setFilter = (key) => (value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))
    setVisible(PAGE_SIZE)
  }

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setVisible(PAGE_SIZE)
  }

  const handleConnect = (profile) => {
    if (!currentUserId) {
      toast.error('Please log in or sign up to send a connection request!')
      return
    }
    run(() => actions.requestConnection(profile.id), `Request sent to ${profile.name}!`)
  }

  const handleAccept = (id) =>
    run(() => actions.respondToConnection(id, true), 'Connection request accepted!')

  const relationOf = (profile) => {
    if (!currentUserId) return null

    const connection = connectionBetween(db, currentUserId, profile.id)

    if (!connection) return null

    return {
      id: connection.id,
      status: connection.status,
      direction:
        String(connection.requester_id) === String(currentUserId)
          ? 'outgoing'
          : 'incoming',
    }
  }

  const hasFilters = Object.values(filters).some(Boolean)
  const activeFilterCount = Object.values(filters).filter(Boolean).length

  return (
    <main className="sec sec--cream explore-page">
      <Doodle
        icon={StarOutlineIcon}
        desktop={{ top: 8, right: 40, size: 36, rotate: 7 }}
        opacity={0.15}
      />

      <Doodle
        icon={SquiggleIcon}
        desktop={{ bottom: -20, left: 24, size: 48, rotate: -4 }}
        opacity={0.15}
      />

      <Doodle
        icon={LoopIcon}
        desktop={{ top: '35%', left: 24, size: 30, rotate: 11 }}
        opacity={0.12}
      />

      <Doodle
        icon={LightbulbIcon}
        desktop={{ top: '60%', right: 40, size: 34, rotate: -9 }}
        opacity={0.13}
      />

      <div className="page section explore-page__content">
        <Reveal delay={0}>
          <header className="explore-header">
            <div>
              <span className="explore-eyebrow">DISCOVER YOUR COMMUNITY</span>
              <h1 className="page-heading">Explore profiles</h1>
              <p className="page-sub">
                Find people whose skills complement yours. Log in to send
                connection requests.
              </p>
            </div>

            <div className="explore-result-summary">
              <span className="explore-result-summary__number">
                {rows.length}
              </span>
              <span className="explore-result-summary__label">
                {rows.length === 1 ? 'learner found' : 'learners found'}
              </span>
            </div>
          </header>
        </Reveal>

        <Reveal delay={80}>
          <section className="explore-filter-panel">
            <div className="explore-filter-heading">
              <div>
                <span className="explore-filter-title">Find your match</span>
                <span className="explore-filter-subtitle">
                  Search and narrow down profiles
                </span>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  className="explore-clear-btn"
                  onClick={clearFilters}
                >
                  Clear all ({activeFilterCount})
                </button>
              )}
            </div>

            <div className="filter-bar explore-filter-bar">
              <input
                className="filter-bar__skill"
                type="search"
                placeholder="Search any skill..."
                aria-label="Search by skill"
                value={filters.skill}
                onChange={(event) => setFilter('skill')(event.target.value)}
              />

              <Select
                value={filters.level}
                onChange={setFilter('level')}
                aria-label="Filter by level"
                placeholder="All levels"
                options={[
                  { value: '', label: 'All levels' },
                  ...levels.map((level) => ({ value: level, label: level })),
                ]}
              />

              <Select
                value={filters.availability}
                onChange={setFilter('availability')}
                aria-label="Filter by availability"
                placeholder="Any availability"
                options={[
                  { value: '', label: 'Any availability' },
                  ...availabilities.map((availability) => ({
                    value: availability,
                    label: availability,
                  })),
                ]}
              />

              <Select
                value={filters.college}
                onChange={setFilter('college')}
                aria-label="Filter by college"
                placeholder="Any college"
                options={[
                  { value: '', label: 'Any college' },
                  ...colleges.map((college) => ({
                    value: college,
                    label: college,
                  })),
                ]}
              />
            </div>

            <div className="explore-filter-footer">
              <span className="explore-filter-hint">
                {hasFilters
                  ? `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} applied`
                  : 'Showing all available learners'}
              </span>

              <label className="explore-sort">
                <span>Sort by</span>
                <Select
                  value={sort}
                  onChange={setSort}
                  aria-label="Sort profiles"
                  options={[
                    { value: 'match', label: 'Best match' },
                    { value: 'rating', label: 'Top rated' },
                    { value: 'name', label: 'Name (A–Z)' },
                  ]}
                />
              </label>
            </div>
          </section>
        </Reveal>

        <section className="explore-results">
          <div className="explore-results-heading">
            <div>
              <h2>People you may like</h2>
              <p>Connect, exchange knowledge and grow together.</p>
            </div>

            <span className="explore-results-count">
              {Math.min(visible, rows.length)} of {rows.length}
            </span>
          </div>

          {rows.length > 0 ? (
            <div className="match-grid explore-match-grid">
              {rows.slice(0, visible).map(({ profile, match }, index) => (
                <Reveal
                  key={profile.id}
                  delay={Math.min(index * 65, 350)}
                >
                  <MatchCard
                    profile={profile}
                    match={match}
                    relation={relationOf(profile)}
                    onConnect={() => handleConnect(profile)}
                    onAccept={handleAccept}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="explore-empty">
              <div className="explore-empty__icon" aria-hidden="true">
                <Search size="1em" />
              </div>

              <h3>No profiles found</h3>

              <p>
                We couldn't find anyone matching these filters. Try changing
                your search or clearing some filters.
              </p>

              {hasFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          )}

          {rows.length > visible && (
            <div className="explore-load-more">
              <Button
                variant="outline"
                onClick={() => setVisible((previous) => previous + PAGE_SIZE)}
              >
                Show more profiles ({rows.length - visible} left)
              </Button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
