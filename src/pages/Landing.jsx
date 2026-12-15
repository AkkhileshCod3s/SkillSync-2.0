import { Link, useNavigate } from 'react-router-dom'
import { TaglineBadge, Button } from '../components/ui'
import footerLogoIcon from '../assets/footer-logo-icon.png'
import Reveal from '../components/Reveal'
import { Repeat, Wrench, HandCoins, Users, ClipboardCheck } from '../assets/icons'

export default function Landing() {
  const navigate = useNavigate()
  return (
    <div className="landing">
      <section className="sec sec--cream hero">
        <svg className="hero__arc" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <path
              id="hero-arc-circle"
              d="M200,200 m-150,0 a150,150 0 1,1 300,0 a150,150 0 1,1 -300,0"
            />
          </defs>
          <text>
            <textPath href="#hero-arc-circle">
              trade skills · grow together · trade skills · grow together ·
            </textPath>
          </text>
        </svg>

        <Reveal delay={0}>
          <TaglineBadge icon={<Repeat size={16} />}>
            Learn something new, teach something you know
          </TaglineBadge>
        </Reveal>

        <Reveal delay={100}>
          <h1 className="hero__headline">
            Skill <span className="hl">swap</span>, not
            <br />
            skill shop.
          </h1>
        </Reveal>

        <Reveal delay={200}>
          <p className="hero__subhead">
            SkillSync connects people who want to learn with people who already know how. No fees
            for learning something new — just trade a skill you have for one you want.
          </p>
        </Reveal>

        <Reveal delay={300}>
          <div className="hero__ctas">
            <Button variant="primary" arrow onClick={() => navigate('/signup')}>
              Create My Profile
            </Button>
            <Link to="/explore">
              <Button variant="mint">Explore Profiles</Button>
            </Link>
          </div>
          <p className="hero__caption">free forever · no credit card · browse before you sign up</p>
        </Reveal>
      </section>
      <section id="how-it-works" className="sec sec--black section">
        <div className="how-header">
          <Reveal>
            <TaglineBadge icon={<Wrench size={16} />}>the process</TaglineBadge>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="how__heading">Three steps. Zero cost.</h2>
          </Reveal>
        </div>
        <div className="how-grid">
          <Reveal delay={0}>
            <article className="sticky-card--mint how-card">
              <span className="how-card__num">1</span>
              <h3>List your skills</h3>
              <p>
                Tell us what you're good at and what you're dying to learn. Guitar, Python, public
                speaking — whatever it is.
              </p>
            </article>
          </Reveal>
          <Reveal delay={120}>
            <article className="sticky-card--teal how-card">
              <span className="how-card__num">2</span>
              <h3>Get matched</h3>
              <p>
                We find people whose 'want to learn' matches your 'can teach' — and vice versa.
                Perfect swaps get a special badge.
              </p>
            </article>
          </Reveal>
          <Reveal delay={240}>
            <article className="sticky-card--blush how-card">
              <span className="how-card__num">3</span>
              <h3>Schedule &amp; learn</h3>
              <p>
                Pick a time, hop on a call, and start swapping knowledge. Rate each other after so
                the community stays high-quality.
              </p>
            </article>
          </Reveal>
        </div>
      </section>
      <section className="sec sec--cream section">
        <div className="how-header">
          <Reveal>
            <h2 className="why__heading">Why people are swapping, not shopping</h2>
          </Reveal>
        </div>
        <div className="why-grid">
          <Reveal delay={0}>
            <div className="why-col">
              <HandCoins size={24} />
              <h3>No money changes hands</h3>
              <p>
                Traditional tutoring costs money. SkillSync runs on trade — you teach, you learn,
                everyone wins.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="why-col">
              <Users size={24} />
              <h3>Real people, real skills</h3>
              <p>
                Every profile is a real person with real skills to offer — not a course catalog.
                Learn from someone who's actually excited to teach.
              </p>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="why-col">
              <ClipboardCheck size={24} />
              <h3>Built for students &amp; self-learners</h3>
              <p>
                Whether you're on campus or just curious, SkillSync makes it easy to find your next
                mentor — or your next student.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="sec sec--black section">
        <Reveal>
          <div className="sticky-card perfect-match">
            <TaglineBadge icon={null}>our favorite feature</TaglineBadge>
            <h2 className="perfect-match__heading">
              When two people swap exactly what the other wants
            </h2>
            <p className="perfect-match__body">
              We call it a Perfect Match — you teach them what they're learning, they teach you
              what you're learning. It's the cleanest trade on the platform, and we flag it for you
              automatically.
            </p>
          </div>
        </Reveal>
      </section>
      <section className="sec sec--cream final-cta" style={{ position: 'relative' }}>
        <Reveal delay={0}>
          <h2 className="final-cta__headline">
            Ready to <span className="hl">swap</span>?
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="final-cta__subhead">Join people already trading skills on SkillSync.</p>
        </Reveal>
        <Reveal delay={200}>
          <Button variant="primary" arrow onClick={() => navigate('/signup')}>
            Create My Profile
          </Button>
          <p className="hero__caption">takes less than 2 minutes</p>
        </Reveal>
      </section>
      <footer className="sec sec--black landing__footer" style={{ position: 'relative' }}>
        <div className="landing__footer-brand">
          <img src={footerLogoIcon} alt="SkillSync logo" width={32} height={32} />
          <span className="landing__footer-wordmark">SkillSync</span>
          <span className="landing__footer-tagline">Skill swap, not skill shop.</span>
        </div>
        <nav className="landing__footer-links">
          <Link to="/explore">Explore Profiles</Link>
          <span aria-hidden="true">·</span>
          <a href="#how-it-works">How It Works</a>
          <span aria-hidden="true">·</span>
          <Link to="/login">Login</Link>
        </nav>
        <p className="landing__footer-copy">
          © {new Date().getFullYear()} SkillSync. Built for people who love to learn.
        </p>
      </footer>
    </div>
  )
}
