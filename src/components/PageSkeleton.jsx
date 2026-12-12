import './skeleton.css'

export function Sk({
  width,
  height = 16,
  variant = 'rect',
  dark = false,
  className = '',
  style = {},
}) {
  const variantClass =
    variant === 'pill'
      ? 'sk--pill'
      : variant === 'circle'
        ? 'sk--circle'
        : variant === 'card'
          ? 'sk--card'
          : ''

  return (
    <span
      aria-hidden="true"
      className={`sk ${variantClass} ${dark ? 'sk--dark' : ''} ${className}`.trim()}
      style={{
        width,
        height,
        ...style,
      }}
    />
  )
}

export function LeaderboardContentSkeleton() {
  return (
    <div aria-hidden="true">
      <section className="leaderboard-top">
        <div className="leaderboard-top__grid">
          {[0, 1, 2].map((idx) => (
            <article key={idx} className="leaderboard-top-card">
              <Sk width={44} height={24} variant="pill" />
              <Sk width={58} height={58} variant="circle" />
              <Sk width="65%" height={18} />
              <Sk width="50%" height={13} />
              <Sk width={110} height={16} />
              <Sk width={120} height={13} />
            </article>
          ))}
        </div>
      </section>

      <section className="leaderboard-rankings">
        <div className="leaderboard-rankings__heading">
          <Sk width={130} height={22} />
          <Sk width={160} height={14} />
        </div>

        <ol className="leader-list leaderboard-list">
          {[0, 1, 2, 3, 4].map((idx) => (
            <li key={idx} className="card leader-row leaderboard-row">
              <Sk width={34} height={34} variant="circle" />
              <Sk width={46} height={46} variant="circle" />
              <div className="leader-row__info leaderboard-row__info">
                <Sk width="42%" height={16} />
                <Sk width="30%" height={12} />
              </div>
              <div className="leader-row__stats leaderboard-row__stats">
                <Sk width={96} height={16} />
                <Sk width={72} height={14} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export function ChatMessagesSkeleton() {
  return (
    <div className="sk-chat-bubbles" aria-hidden="true">
      <div className="sk-chat-bubble">
        <span className="sk sk-chat-bubble__box" />
      </div>
      <div className="sk-chat-bubble sk-chat-bubble--mine">
        <span className="sk sk-chat-bubble__box" />
      </div>
      <div className="sk-chat-bubble">
        <span className="sk sk-chat-bubble__box" style={{ width: 'min(58%, 220px)' }} />
      </div>
      <div className="sk-chat-bubble sk-chat-bubble--mine">
        <span className="sk sk-chat-bubble__box" style={{ width: 'min(66%, 270px)' }} />
      </div>
    </div>
  )
}

function LandingSkeleton() {
  return (
    <div className="landing" aria-busy="true" aria-label="Loading page">
      <section className="sec sec--cream hero sk-hero">
        <Sk width={260} height={32} variant="pill" />
        <div className="sk-col sk-col--center" style={{ width: '100%', gap: 14 }}>
          <Sk className="sk-hero__title" height={58} variant="card" />
          <Sk className="sk-hero__title sk-hero__title--short" height={58} variant="card" />
        </div>
        <div className="sk-col sk-col--center" style={{ width: '100%', gap: 10 }}>
          <Sk className="sk-hero__sub" height={16} />
          <Sk className="sk-hero__sub sk-hero__sub--short" height={16} />
        </div>
        <div className="hero__ctas">
          <Sk width={186} height={46} variant="pill" />
          <Sk width={164} height={46} variant="pill" />
        </div>
        <Sk width={240} height={14} />
      </section>

      <section className="sec sec--black section">
        <div className="how-header">
          <Sk width={130} height={30} variant="pill" dark />
          <Sk width={320} height={40} dark />
        </div>
        <div className="how-grid">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="sticky-card how-card" style={{ minHeight: 190 }}>
              <Sk width={30} height={38} dark />
              <Sk width="60%" height={20} dark />
              <Sk width="100%" height={14} dark />
              <Sk width="85%" height={14} dark />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function AuthSkeleton({ isSignup = false }) {
  return (
    <div
      className={`auth-wrap ${isSignup ? 'signup-wrap' : 'login-wrap'}`}
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className={isSignup ? 'signup-layout' : 'login-layout'}>
        <aside className={isSignup ? 'signup-intro' : 'login-intro'}>
          <Sk width={150} height={14} />
          <div className="sk-col" style={{ marginTop: 22, marginBottom: 16 }}>
            <Sk width="85%" height={46} />
            <Sk width="70%" height={46} />
          </div>
          <div className="sk-col sk-col--tight">
            <Sk width="92%" height={15} />
            <Sk width="78%" height={15} />
          </div>
          <div className="sk-col" style={{ marginTop: 32, gap: 18 }}>
            <Sk width="100%" height={isSignup ? 56 : 76} variant="card" />
            {isSignup && <Sk width="100%" height={56} variant="card" />}
            {isSignup && <Sk width="100%" height={56} variant="card" />}
          </div>
        </aside>

        <section className={`card auth-card ${isSignup ? 'signup-card' : 'login-card'}`}>
          <div className="sk-col sk-col--center" style={{ marginBottom: 26 }}>
            <Sk width={190} height={34} />
          </div>

          <div className="stack">
            {Array.from({ length: isSignup ? 4 : 2 }).map((_, idx) => (
              <div key={idx} className="field">
                <Sk width={100} height={13} />
                <Sk width="100%" height={48} variant="card" />
              </div>
            ))}
            <Sk width="100%" height={50} variant="pill" style={{ marginTop: 8 }} />
          </div>

          <div className="auth-card__foot">
            <Sk width={210} height={14} style={{ margin: '0 auto' }} />
          </div>
        </section>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <section className="sec sec--cream dashboard-main">
        <div className="page section dashboard-page">
          <div className="dashboard-welcome">
            <div className="dashboard-welcome__content sk-col" style={{ flex: 1 }}>
              <Sk width={150} height={12} />
              <Sk width="55%" height={44} />
              <Sk width="75%" height={15} />
            </div>
            <div className="dashboard-welcome__art">
              <Sk width={104} height={104} style={{ borderRadius: 34 }} />
            </div>
          </div>

          <div className="dashboard-stats">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="dashboard-stat">
                <div className="dashboard-stat__top">
                  <Sk width={43} height={43} style={{ borderRadius: 14 }} />
                  <Sk width={78} height={12} />
                </div>
                <Sk width={48} height={34} />
                <Sk width={120} height={14} style={{ margin: '10px 0 16px' }} />
                <Sk width={105} height={14} />
              </div>
            ))}
          </div>

          <div className="dashboard-content-grid">
            {[0, 1].map((idx) => (
              <section key={idx} className="dashboard-panel">
                <div className="dashboard-panel__heading">
                  <div className="sk-col sk-col--tight">
                    <Sk width={96} height={11} />
                    <Sk width={160} height={26} />
                  </div>
                  <Sk width={64} height={16} />
                </div>
                <Sk width="100%" height={135} variant="card" />
                <Sk width="100%" height={43} style={{ marginTop: 17, borderRadius: 12 }} />
              </section>
            ))}
          </div>

          <section className="dashboard-recommendations">
            <div className="dashboard-section-heading">
              <div className="sk-col sk-col--tight">
                <Sk width={160} height={11} />
                <Sk width={240} height={30} />
                <Sk width={300} height={14} />
              </div>
              <Sk width={80} height={16} />
            </div>

            <div className="dashboard-recommendation-grid">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="dashboard-person-card">
                  <div className="dashboard-person-card__top">
                    <Sk width={48} height={48} variant="circle" />
                    <Sk width={82} height={24} variant="pill" />
                  </div>
                  <div className="sk-col sk-col--tight">
                    <Sk width="60%" height={16} />
                    <Sk width="45%" height={12} />
                  </div>
                  <div className="sk-row sk-row--wrap">
                    <Sk width={72} height={24} variant="pill" />
                    <Sk width={84} height={24} variant="pill" />
                  </div>
                  <Sk width="100%" height={14} style={{ marginTop: 'auto' }} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="sec sec--black dashboard-quick-section">
        <div className="dashboard-quick-page">
          <div className="dashboard-quick-heading sk-col sk-col--tight">
            <Sk width={135} height={12} dark />
            <Sk width={300} height={36} dark />
            <Sk width={260} height={14} dark />
          </div>
          <div className="dashboard-quick-grid">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="dashboard-quick-card sk-dash-quick-card" style={{ background: 'rgba(247, 242, 223, 0.08)' }}>
                <Sk width={39} height={39} style={{ borderRadius: 12 }} dark />
                <div className="sk-col sk-col--tight" style={{ width: '100%' }}>
                  <Sk width="65%" height={15} dark />
                  <Sk width="85%" height={12} dark />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function ExploreSkeleton() {
  return (
    <main className="sec sec--cream explore-page" aria-busy="true" aria-label="Loading explore">
      <div className="page section explore-page__content">
        <header className="explore-header">
          <div className="sk-col" style={{ flex: 1 }}>
            <Sk width={160} height={11} />
            <Sk width={260} height={40} />
            <Sk width="70%" height={16} />
          </div>
          <div className="explore-result-summary">
            <Sk width={44} height={30} />
            <Sk width={76} height={12} style={{ marginTop: 6 }} />
          </div>
        </header>

        <section className="explore-filter-panel">
          <div className="explore-filter-heading">
            <div className="sk-col sk-col--tight">
              <Sk width={130} height={16} />
              <Sk width={190} height={12} />
            </div>
          </div>
          <div className="filter-bar explore-filter-bar">
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
          </div>
        </section>

        <section className="explore-results">
          <div className="explore-results-heading">
            <div className="sk-col sk-col--tight">
              <Sk width={190} height={24} />
              <Sk width={240} height={13} />
            </div>
            <Sk width={72} height={26} variant="pill" />
          </div>

          <div className="match-grid explore-match-grid">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <article key={idx} className="card match-card">
                <div className="match-card__top">
                  <div className="match-card__who">
                    <Sk width={46} height={46} variant="circle" />
                    <div className="sk-col sk-col--tight" style={{ flex: 1 }}>
                      <Sk width={130} height={17} />
                      <Sk width={100} height={12} />
                    </div>
                  </div>
                  <Sk width={46} height={26} variant="pill" />
                </div>
                <div className="sk-col sk-col--tight">
                  <Sk width="95%" height={13} />
                  <Sk width="75%" height={13} />
                </div>
                <div className="sk-row sk-row--wrap">
                  <Sk width={68} height={24} variant="pill" />
                  <Sk width={82} height={24} variant="pill" />
                  <Sk width={60} height={24} variant="pill" />
                </div>
                <div className="match-card__foot">
                  <Sk width={120} height={16} />
                  <Sk width={96} height={36} variant="pill" />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

function ConnectionsSkeleton() {
  return (
    <div className="sec sec--cream connections-page" aria-busy="true" aria-label="Loading connections">
      <main className="page section connections-content">
        <header className="connections-header">
          <div className="sk-col" style={{ flex: 1 }}>
            <Sk width={100} height={11} />
            <Sk width={220} height={40} />
            <Sk width="65%" height={16} />
          </div>
          <Sk width={62} height={62} style={{ borderRadius: 19 }} />
        </header>

        <div className="connections-overview">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="connections-stat">
              <Sk width={42} height={42} style={{ borderRadius: 13 }} />
              <div className="sk-col sk-col--tight">
                <Sk width={36} height={24} />
                <Sk width={110} height={13} />
              </div>
            </div>
          ))}
        </div>

        <div className="connections-tabs-wrapper">
          <div className="connections-tabs">
            <Sk width={138} height={42} variant="pill" />
            <Sk width={154} height={42} variant="pill" />
            <Sk width={118} height={42} variant="pill" />
          </div>
        </div>

        <div className="connections-list-heading">
          <div className="sk-col sk-col--tight">
            <Sk width={160} height={24} />
            <Sk width={220} height={13} />
          </div>
          <Sk width={90} height={30} variant="pill" />
        </div>

        <div className="conn-list connections-list">
          {[0, 1, 2].map((idx) => (
            <article key={idx} className="sticky-card sticky-card--bordered conn-row connections-card">
              <div className="connections-card__person">
                <Sk width={54} height={54} variant="circle" />
                <div className="sk-col sk-col--tight">
                  <Sk width={140} height={17} />
                  <Sk width={110} height={12} />
                </div>
              </div>
              <div className="sk-row sk-row--wrap">
                <Sk width={76} height={26} variant="pill" />
                <Sk width={64} height={26} variant="pill" />
              </div>
              <Sk width={92} height={28} variant="pill" />
              <Sk width={116} height={38} variant="pill" />
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}

function SessionsSkeleton() {
  return (
    <main className="sessions-page" aria-busy="true" aria-label="Loading sessions">
      <header className="sessions-heading">
        <div className="sessions-heading__content sk-col" style={{ flex: 1 }}>
          <Sk width={120} height={12} />
          <Sk width={220} height={44} />
          <Sk width="75%" height={15} />
        </div>
        <Sk width={78} height={78} style={{ borderRadius: 24 }} />
      </header>

      <section className="sessions-overview">
        {[0, 1, 2, 3].map((idx) => (
          <article key={idx} className="sessions-stat">
            <Sk width={44} height={44} style={{ borderRadius: 14 }} />
            <div className="sk-col sk-col--tight">
              <Sk width={88} height={12} />
              <Sk width={36} height={24} />
            </div>
          </article>
        ))}
      </section>

      <section className="sessions-schedule">
        <div className="sessions-schedule__intro">
          <Sk width={44} height={44} style={{ borderRadius: 14 }} />
          <div className="sk-col sk-col--tight">
            <Sk width={110} height={11} />
            <Sk width={200} height={26} />
            <Sk width={280} height={13} />
          </div>
        </div>
        <div className="sessions-form__grid" style={{ marginTop: 18 }}>
          <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
          <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
          <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
        </div>
      </section>

      <section className="sessions-section">
        <div className="sessions-section__heading">
          <div className="sk-col sk-col--tight">
            <Sk width={96} height={11} />
            <Sk width={190} height={26} />
          </div>
          <Sk width={90} height={28} variant="pill" />
        </div>
        <div className="sessions-list">
          {[0, 1].map((idx) => (
            <article key={idx} className="card session-card">
              <div className="session-card__main">
                <Sk width={46} height={46} variant="circle" />
                <div className="sk-col sk-col--tight" style={{ flex: 1 }}>
                  <Sk width="55%" height={17} />
                  <Sk width="40%" height={13} />
                </div>
              </div>
              <div className="session-card__right">
                <Sk width={88} height={28} variant="pill" />
                <Sk width={110} height={34} variant="pill" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function ChatSkeleton() {
  return (
    <main className="page section chat-page" aria-busy="true" aria-label="Loading messages">
      <div className="chat-page__heading">
        <div className="sk-col" style={{ flex: 1 }}>
          <Sk width={115} height={12} />
          <Sk width={190} height={40} />
          <Sk width="60%" height={15} />
        </div>
        <Sk width={58} height={58} variant="circle" />
      </div>

      <div className="chat">
        <aside className="chat__list card">
          <div className="chat__list-heading">
            <Sk width={140} height={22} />
            <Sk width={26} height={26} variant="pill" />
          </div>
          <div className="chat__partners">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="chat__partner">
                <Sk width={42} height={42} variant="circle" />
                <div className="sk-col sk-col--tight" style={{ flex: 1 }}>
                  <Sk width="70%" height={15} />
                  <Sk width="50%" height={11} />
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="chat__main card">
          <header className="chat__header">
            <div className="chat__header-person">
              <Sk width={42} height={42} variant="circle" />
              <div className="sk-col sk-col--tight">
                <Sk width={135} height={16} />
                <Sk width={110} height={12} />
              </div>
            </div>
            <Sk width={76} height={14} />
          </header>
          <div className="chat__messages">
            <ChatMessagesSkeleton />
          </div>
          <div className="chat__form">
            <Sk width="100%" height={46} variant="pill" className="sk-grow" />
            <Sk width={105} height={46} variant="pill" />
          </div>
        </section>
      </div>
    </main>
  )
}

function LeaderboardSkeleton() {
  return (
    <main className="sec sec--cream leaderboard-page" aria-busy="true" aria-label="Loading leaderboard">
      <div className="page page--narrow section leaderboard-content">
        <header className="leaderboard-header">
          <div className="sk-col" style={{ flex: 1 }}>
            <Sk width={140} height={11} />
            <Sk width={230} height={40} />
            <Sk width="68%" height={15} />
          </div>
          <div className="leaderboard-total">
            <Sk width={38} height={28} />
            <Sk width={88} height={12} style={{ marginTop: 6 }} />
          </div>
        </header>

        <div className="leaderboard-tabs">
          <Sk width={110} height={40} variant="pill" />
          <Sk width={136} height={40} variant="pill" />
        </div>

        <div className="leaderboard-category">
          <div className="sk-col sk-col--tight">
            <Sk width={180} height={22} />
            <Sk width={150} height={13} />
          </div>
          <Sk width={84} height={26} variant="pill" />
        </div>

        <LeaderboardContentSkeleton />
      </div>
    </main>
  )
}

function LearningPlanSkeleton() {
  return (
    <main className="sec sec--cream learning-plan-page" aria-busy="true" aria-label="Loading learning plan">
      <div className="page page--narrow section learning-plan-content">
        <header className="learning-plan-header">
          <div className="sk-col" style={{ flex: 1 }}>
            <Sk width={190} height={11} />
            <Sk width={240} height={40} />
            <Sk width="65%" height={15} />
          </div>
          <Sk width={56} height={56} style={{ borderRadius: 16 }} />
        </header>

        <section className="sticky-card sticky-card--bordered plan-card learning-plan-card">
          <div className="learning-plan-overview">
            <div className="plan-head learning-plan-overview__heading">
              <div className="sk-col sk-col--tight">
                <Sk width={96} height={11} />
                <Sk width={210} height={24} />
              </div>
              <Sk width={54} height={32} />
            </div>
            <Sk width="100%" height={12} variant="pill" />
            <div className="learning-plan-stats">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="learning-plan-stat">
                  <Sk width={30} height={26} />
                  <Sk width={70} height={12} />
                </div>
              ))}
            </div>
          </div>

          <div className="learning-plan-milestones">
            <div className="plan-list learning-plan-list">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="plan-item learning-plan-item">
                  <Sk width={18} height={18} />
                  <Sk width={`${62 + (idx % 3) * 10}%`} height={16} />
                </div>
              ))}
            </div>
          </div>

          <div className="learning-plan-add-section">
            <div className="plan-add learning-plan-add">
              <Sk width="100%" height={46} style={{ borderRadius: 12 }} className="sk-grow" />
              <Sk width={145} height={46} variant="pill" />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function ProfileSkeleton() {
  return (
    <main className="profile-page" aria-busy="true" aria-label="Loading profile">
      <section className="profile-hero">
        <div className="profile-hero__top">
          <Sk width={130} height={12} />
        </div>
        <div className="profile-hero__main sk-profile-hero-main">
          <div className="profile-identity">
            <Sk width={88} height={88} variant="circle" />
            <div className="profile-identity__details sk-col">
              <Sk width={200} height={34} />
              <div className="sk-row sk-row--wrap">
                <Sk width={120} height={14} />
                <Sk width={95} height={14} />
                <Sk width={100} height={14} />
              </div>
              <div className="sk-row">
                <Sk width={95} height={16} />
                <Sk width={80} height={14} />
              </div>
            </div>
          </div>
          <Sk width={130} height={42} variant="pill" />
        </div>
      </section>

      <section className="profile-content-card">
        <div className="profile-section-heading">
          <div className="sk-col sk-col--tight">
            <Sk width={120} height={11} />
            <Sk width={90} height={26} />
          </div>
          <Sk width={43} height={43} style={{ borderRadius: 14 }} />
        </div>
        <div className="sk-col sk-col--tight">
          <Sk width="95%" height={14} />
          <Sk width="80%" height={14} />
        </div>
      </section>

      <div className="profile-skills-grid">
        {[0, 1].map((idx) => (
          <section key={idx} className="profile-content-card profile-skill-card">
            <div className="profile-section-heading">
              <div className="sk-col sk-col--tight">
                <Sk width={110} height={11} />
                <Sk width={140} height={26} />
              </div>
              <Sk width={43} height={43} style={{ borderRadius: 14 }} />
            </div>
            <div className="sk-row sk-row--wrap">
              <Sk width={78} height={28} variant="pill" />
              <Sk width={92} height={28} variant="pill" />
              <Sk width={66} height={28} variant="pill" />
            </div>
          </section>
        ))}
      </div>

      <section className="profile-reviews-section">
        <div className="profile-section-heading profile-reviews-heading">
          <div className="sk-col sk-col--tight">
            <Sk width={135} height={11} />
            <Sk width={110} height={26} />
          </div>
          <Sk width={86} height={32} variant="pill" />
        </div>
        <div className="profile-reviews-list">
          {[0, 1].map((idx) => (
            <article key={idx} className="profile-review-card">
              <div className="profile-review-card__top">
                <div className="profile-review-author">
                  <Sk width={42} height={42} variant="circle" />
                  <div className="sk-col sk-col--tight">
                    <Sk width={120} height={15} />
                    <Sk width={80} height={11} />
                  </div>
                </div>
                <Sk width={85} height={15} />
              </div>
              <Sk width="85%" height={14} style={{ marginTop: 15 }} />
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function ProfileSetupSkeleton() {
  return (
    <main className="setup-page setup-page--modern" aria-busy="true" aria-label="Loading profile setup">
      <header className="setup-intro">
        <div className="setup-intro__content sk-col">
          <Sk width={150} height={11} />
          <Sk width={250} height={40} />
          <Sk width="70%" height={15} />
        </div>
      </header>

      <section className="setup-progress">
        <div className="setup-progress__top">
          <Sk width={100} height={12} />
          <Sk width={80} height={12} />
        </div>
        <Sk width="100%" height={10} variant="pill" />
        <div className="setup-step-list">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="setup-step-card">
              <Sk width={36} height={36} style={{ borderRadius: 11 }} />
              <div className="sk-col sk-col--tight" style={{ flex: 1 }}>
                <Sk width="60%" height={14} />
                <Sk width="85%" height={11} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card setup-wizard-card">
        <div className="setup-wizard-card__heading">
          <Sk width={48} height={48} style={{ borderRadius: 15 }} />
          <div className="sk-col sk-col--tight" style={{ flex: 1 }}>
            <Sk width={60} height={11} />
            <Sk width={150} height={24} />
            <Sk width={220} height={13} />
          </div>
        </div>
        <div className="setup-form-content">
          <div className="setup-field">
            <Sk width={110} height={13} />
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
          </div>
          <div className="setup-field">
            <Sk width={130} height={13} />
            <Sk width="100%" height={46} style={{ borderRadius: 12 }} />
          </div>
          <div className="setup-field">
            <Sk width={150} height={13} />
            <Sk width="100%" height={110} style={{ borderRadius: 12 }} />
          </div>
        </div>
      </section>
    </main>
  )
}

function GenericSkeleton() {
  return (
    <div className="sec sec--cream" aria-busy="true" aria-label="Loading page">
      <div className="page section sk-col" style={{ gap: 20 }}>
        <Sk width={240} height={38} />
        <Sk width="60%" height={16} />
        <Sk width="100%" height={180} variant="card" />
      </div>
    </div>
  )
}

export default function PageSkeleton({ pathname = '/' }) {
  if (pathname === '/') return <LandingSkeleton />
  if (pathname === '/login') return <AuthSkeleton isSignup={false} />
  if (pathname === '/signup') return <AuthSkeleton isSignup />
  if (pathname.startsWith('/dashboard')) return <DashboardSkeleton />
  if (pathname.startsWith('/explore')) return <ExploreSkeleton />
  if (pathname.startsWith('/connections')) return <ConnectionsSkeleton />
  if (pathname.startsWith('/sessions')) return <SessionsSkeleton />
  if (pathname.startsWith('/chat')) return <ChatSkeleton />
  if (pathname.startsWith('/leaderboard')) return <LeaderboardSkeleton />
  if (pathname.startsWith('/learning-plan')) return <LearningPlanSkeleton />
  if (pathname.startsWith('/profile-setup')) return <ProfileSetupSkeleton />
  if (pathname.startsWith('/profile')) return <ProfileSkeleton />
  return <GenericSkeleton />
}
