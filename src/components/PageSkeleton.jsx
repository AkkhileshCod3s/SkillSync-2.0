import './skeleton.css'

// One grey placeholder block. variant: rect | pill | circle | card
export function Sk({
  width,
  height = 16,
  variant = 'rect',
  className = '',
  style = {},
}) {
  const variants = { pill: 'sk--pill', circle: 'sk--circle', card: 'sk--card' }

  return (
    <span
      aria-hidden="true"
      className={`sk ${variants[variant] || ''} ${className}`.trim()}
      style={{ width, height, ...style }}
    />
  )
}

const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i))

export function ChatMessagesSkeleton() {
  return (
    <div className="sk-chat-bubbles" aria-hidden="true">
      {repeat(4, (i) => (
        <div key={i} className={`sk-chat-bubble ${i % 2 ? 'sk-chat-bubble--mine' : ''}`}>
          <span className="sk sk-chat-bubble__box" />
        </div>
      ))}
    </div>
  )
}

export function LeaderboardContentSkeleton() {
  return (
    <div aria-hidden="true">
      <section className="leaderboard-top">
        <div className="leaderboard-top__grid">
          {repeat(3, (i) => (
            <article key={i} className="leaderboard-top-card">
              <Sk width={44} height={24} variant="pill" />
              <Sk width={58} height={58} variant="circle" />
              <Sk width="65%" height={18} />
              <Sk width="50%" height={13} />
            </article>
          ))}
        </div>
      </section>

      <section className="leaderboard-rankings">
        <ol className="leader-list leaderboard-list">
          {repeat(5, (i) => (
            <li key={i} className="card leader-row leaderboard-row">
              <Sk width={34} height={34} variant="circle" />
              <Sk width={46} height={46} variant="circle" />
              <div className="leader-row__info leaderboard-row__info">
                <Sk width="42%" height={16} />
                <Sk width="30%" height={12} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

// How many placeholder blocks each route shows while its page loads.
const LAYOUTS = [
  { path: '/login', fields: 2 },
  { path: '/signup', fields: 4 },
  { path: '/profile-setup', fields: 3 },
  { path: '/dashboard', stats: 3, cards: 3 },
  { path: '/explore', cards: 6 },
  { path: '/connections', stats: 3, rows: 3 },
  { path: '/sessions', stats: 4, rows: 2 },
  { path: '/chat', rows: 4 },
  { path: '/leaderboard', stats: 3, rows: 5 },
  { path: '/learning-plan', rows: 4 },
  { path: '/profile', rows: 2 },
]

export default function PageSkeleton({ pathname = '/' }) {
  const layout = LAYOUTS.find((l) => pathname.startsWith(l.path)) || { cards: 3 }

  return (
    <main className="sec sec--cream page section" aria-busy="true" aria-label="Loading page">
      <header className="sk-col" style={{ gap: 10, marginBottom: 28 }}>
        <Sk width={150} height={11} />
        <Sk width={240} height={40} />
        <Sk width="60%" height={15} />
      </header>

      {layout.stats > 0 && (
        <div className="sk-row sk-row--wrap" style={{ gap: 16, marginBottom: 28 }}>
          {repeat(layout.stats, (i) => (
            <Sk key={i} width={170} height={84} variant="card" />
          ))}
        </div>
      )}

      {layout.fields > 0 && (
        <div className="card sk-col" style={{ gap: 18, padding: 28, maxWidth: 460 }}>
          {repeat(layout.fields, (i) => (
            <div key={i} className="sk-col sk-col--tight">
              <Sk width={100} height={13} />
              <Sk width="100%" height={46} variant="card" />
            </div>
          ))}
          <Sk width="100%" height={48} variant="pill" />
        </div>
      )}

      {layout.cards > 0 && (
        <div className="sk-row sk-row--wrap" style={{ gap: 18 }}>
          {repeat(layout.cards, (i) => (
            <Sk key={i} width={300} height={210} variant="card" />
          ))}
        </div>
      )}

      {layout.rows > 0 && (
        <div className="sk-col" style={{ gap: 14 }}>
          {repeat(layout.rows, (i) => (
            <Sk key={i} width="100%" height={76} variant="card" />
          ))}
        </div>
      )}
    </main>
  )
}