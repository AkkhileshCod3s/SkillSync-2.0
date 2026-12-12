
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import { allSkillNames, skillsForUser, userById } from '../data/logic'
import SkillTag from '../components/SkillTag'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  BookOpen,
  UserRound,
  Clock,
  Plus,
  Sparkles,
} from 'lucide-react'
import './pages.css'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

// These values must match the database CHECK constraint.
const SLOTS = ['Flexible', 'Weekday evenings', 'Weekends']

const STEPS = [
  {
    number: 1,
    title: 'About you',
    description: 'Introduce yourself to the community.',
    icon: UserRound,
  },
  {
    number: 2,
    title: 'Your skills',
    description: 'Share what you can teach and want to learn.',
    icon: BookOpen,
  },
  {
    number: 3,
    title: 'Availability',
    description: 'Set your level and preferred schedule.',
    icon: Clock,
  },
]

export default function ProfileSetup() {
  const { db, currentUserId, actions } = useApp()
  const navigate = useNavigate()
  const toast = useToast()

  const me = userById(db, currentUserId) || {
    id: currentUserId,
    name: '',
    bio: '',
    college: '',
    level: 'Intermediate',
    availability: 'Weekends',
  }

  const existing = skillsForUser(db, me.id)

  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)

  const [profile, setProfile] = useState({
    name: me.name || '',
    bio: me.bio || '',
    college: me.college || '',
    level: me.level || 'Intermediate',
    availability: me.availability || 'Weekends',
  })

  const [teach, setTeach] = useState(
    existing.teach.map((s) => ({ entryId: s.id, label: s.name }))
  )

  const [learn, setLearn] = useState(
    existing.learn.map((s) => ({ entryId: s.id, label: s.name }))
  )

  const removed = useRef({ teach: [], learn: [] })

  const [teachInput, setTeachInput] = useState('')
  const [learnInput, setLearnInput] = useState('')

  const suggestions = allSkillNames(db)

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const addTag = (list, setList, value, clear) => {
    const label = value.trim()

    if (!label) return

    const alreadyExists = list.some(
      (item) => item.label.toLowerCase() === label.toLowerCase()
    )

    if (alreadyExists) {
      clear('')
      return
    }

    setList((previous) => [
      ...previous,
      { entryId: null, label },
    ])

    clear('')
  }

  const removeTag = (kind, list, setList, index) => {
    const item = list[index]

    if (item?.entryId) {
      removed.current[kind].push(item.entryId)
    }

    setList((previous) =>
      previous.filter((_, idx) => idx !== index)
    )
  }

  const goNext = () => {
    if (step === 1 && !profile.name.trim()) {
      toast.error('Please enter your display name')
      return
    }

    setStep((previous) => Math.min(previous + 1, 3))
  }

  const goBack = () => {
    setStep((previous) => Math.max(previous - 1, 1))
  }

  const finish = async () => {
    if (!profile.name.trim()) {
      setStep(1)
      toast.error('Please enter your display name')
      return
    }

    setSaving(true)

    try {
      const saved = await actions.saveProfileFields({
        name: profile.name.trim(),
        bio: profile.bio.trim(),
        college: profile.college.trim(),
        level: profile.level,
        availability: profile.availability,
      })

      if (!saved.ok) {
        toast.error(saved.error)
        return
      }

      for (const skill of teach) {
        if (!skill.entryId) {
          await actions.addSkill(skill.label, 'teach')
        }
      }

      for (const skill of learn) {
        if (!skill.entryId) {
          await actions.addSkill(skill.label, 'learn')
        }
      }

      for (const id of removed.current.teach) {
        await actions.removeSkill(id)
      }

      for (const id of removed.current.learn) {
        await actions.removeSkill(id)
      }

      toast.success('Your profile is ready!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error?.message || 'Unable to save your profile')
    } finally {
      setSaving(false)
    }
  }

  const ActiveIcon = STEPS[step - 1].icon

  return (
    <main className="setup-page setup-page--modern">

      {/* Intro */}
      <header className="setup-intro">
        <div className="setup-intro__icon">
          <Sparkles size={23} />
        </div>

        <div className="setup-intro__content">
          <span className="setup-eyebrow">WELCOME TO SKILLSYNC</span>
          <h1>Build your profile</h1>
          <p>
            A few details will help you find the right people to learn
            from and share your knowledge with.
          </p>
        </div>
      </header>

      {/* Step progress */}
      <section className="setup-progress" aria-label="Profile setup progress">
        <div className="setup-progress__top">
          <span>PROFILE SETUP</span>
          <strong>Step {step} of 3</strong>
        </div>

        <div
          className="setup-progress__track"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-label="Setup progress"
        >
          <div
            className="setup-progress__fill"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="setup-step-list">
          {STEPS.map((item) => {
            const StepIcon = item.icon
            const completed = item.number < step
            const active = item.number === step

            return (
              <button
                key={item.number}
                type="button"
                className={[
                  'setup-step-card',
                  active ? 'setup-step-card--active' : '',
                  completed ? 'setup-step-card--done' : '',
                ].filter(Boolean).join(' ')}
                onClick={() => {
                  if (item.number < step) setStep(item.number)
                }}
                disabled={item.number > step}
                aria-current={active ? 'step' : undefined}
              >
                <span className="setup-step-card__icon">
                  {completed ? <Check size={17} /> : <StepIcon size={17} />}
                </span>

                <span className="setup-step-card__text">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Form card */}
      <section className="card setup-wizard-card">

        <div className="setup-wizard-card__heading">
          <div className="setup-wizard-card__heading-icon">
            <ActiveIcon size={22} />
          </div>

          <div>
            <span className="setup-eyebrow">STEP 0{step}</span>
            <h2>{STEPS[step - 1].title}</h2>
            <p>{STEPS[step - 1].description}</p>
          </div>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="setup-form-content">
            <div className="setup-field">
              <label htmlFor="s-name">
                Display name <span>*</span>
              </label>

              <input
                id="s-name"
                className="input"
                value={profile.name}
                onChange={(e) => updateProfile('name', e.target.value)}
                placeholder="Enter your name"
                maxLength={80}
                required
              />

              <small>This is how other learners will see you.</small>
            </div>

            <div className="setup-field">
              <label htmlFor="s-college">College or campus</label>

              <input
                id="s-college"
                className="input"
                value={profile.college}
                onChange={(e) => updateProfile('college', e.target.value)}
                placeholder="e.g. Chitkara University"
                maxLength={120}
              />
            </div>

            <div className="setup-field">
              <label htmlFor="s-bio">A little about yourself</label>

              <textarea
                id="s-bio"
                className="textarea setup-bio-input"
                value={profile.bio}
                onChange={(e) => updateProfile('bio', e.target.value)}
                placeholder="What do you study or build? What are your interests? How do you like to learn?"
                rows={5}
                maxLength={500}
              />

              <div className="setup-field__footer">
                <small>Make it easy for others to know you.</small>
                <small>{profile.bio.length}/500</small>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="setup-form-content">

            {/* Teaching skills */}
            <section className="setup-skill-section">
              <div className="setup-skill-section__heading">
                <div className="setup-skill-section__icon setup-skill-section__icon--teach">
                  <GraduationCap size={20} />
                </div>

                <div>
                  <h3>Skills you can teach</h3>
                  <p>Share the things you can help others learn.</p>
                </div>
              </div>

              <div className="setup-tag-input">
                <input
                  className="input"
                  value={teachInput}
                  onChange={(e) => setTeachInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(teach, setTeach, teachInput, setTeachInput)
                    }
                  }}
                  placeholder="Type a skill, e.g. React, SQL, Guitar"
                  aria-label="Add a skill you can teach"
                />

                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => addTag(teach, setTeach, teachInput, setTeachInput)}
                >
                  <Plus size={16} />
                  Add skill
                </button>
              </div>

              <div className="setup-selected-skills">
                {teach.length ? (
                  teach.map((item, index) => (
                    <SkillTag
                      key={item.entryId || item.label}
                      name={item.label}
                      variant="teach"
                      onRemove={() => removeTag('teach', teach, setTeach, index)}
                    />
                  ))
                ) : (
                  <p className="setup-empty-skills">
                    Your teaching skills will appear here.
                  </p>
                )}
              </div>

              <div className="setup-suggestions">
                <span className="setup-suggestions__label">QUICK PICKS</span>

                <div className="setup-suggestion-list">
                  {suggestions.slice(0, 10).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className="setup-suggestion"
                      onClick={() => addTag(teach, setTeach, skill, setTeachInput)}
                      disabled={teach.some(
                        (item) => item.label.toLowerCase() === skill.toLowerCase()
                      )}
                    >
                      <Plus size={13} />
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <div className="setup-section-divider" />

            {/* Learning skills */}
            <section className="setup-skill-section">
              <div className="setup-skill-section__heading">
                <div className="setup-skill-section__icon setup-skill-section__icon--learn">
                  <BookOpen size={20} />
                </div>

                <div>
                  <h3>Skills you want to learn</h3>
                  <p>Tell us what you would like to explore next.</p>
                </div>
              </div>

              <div className="setup-tag-input">
                <input
                  className="input"
                  value={learnInput}
                  onChange={(e) => setLearnInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(learn, setLearn, learnInput, setLearnInput)
                    }
                  }}
                  placeholder="Type a skill you want to learn"
                  aria-label="Add a skill you want to learn"
                />

                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => addTag(learn, setLearn, learnInput, setLearnInput)}
                >
                  <Plus size={16} />
                  Add skill
                </button>
              </div>

              <div className="setup-selected-skills">
                {learn.length ? (
                  learn.map((item, index) => (
                    <SkillTag
                      key={item.entryId || item.label}
                      name={item.label}
                      variant="learn"
                      onRemove={() => removeTag('learn', learn, setLearn, index)}
                    />
                  ))
                ) : (
                  <p className="setup-empty-skills">
                    Your learning interests will appear here.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="setup-form-content">

            <section className="setup-level-section">
              <div className="setup-field-heading">
                <div className="setup-field-heading__icon">
                  <GraduationCap size={19} />
                </div>

                <div>
                  <h3>Your overall skill level</h3>
                  <p>Choose the level that best describes your current experience.</p>
                </div>
              </div>

              <div className="setup-level-options">
                {LEVELS.map((level, index) => (
                  <button
                    key={level}
                    type="button"
                    className={[
                      'setup-level-option',
                      profile.level === level ? 'setup-level-option--active' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => updateProfile('level', level)}
                    aria-pressed={profile.level === level}
                  >
                    <span className="setup-level-option__number">
                      0{index + 1}
                    </span>
                    <strong>{level}</strong>
                    <span className="setup-level-option__check">
                      {profile.level === level && <Check size={15} />}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <div className="setup-section-divider" />

            <section className="setup-availability-section">
              <div className="setup-field-heading">
                <div className="setup-field-heading__icon">
                  <Clock size={19} />
                </div>

                <div>
                  <h3>When are you usually free?</h3>
                  <p>Choose the schedule that works best for you.</p>
                </div>
              </div>

              <div className="setup-availability-options">
                {SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={[
                      'setup-availability-option',
                      profile.availability === slot
                        ? 'setup-availability-option--active'
                        : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => updateProfile('availability', slot)}
                    aria-pressed={profile.availability === slot}
                  >
                    <span className="setup-availability-option__check">
                      {profile.availability === slot && <Check size={15} />}
                    </span>
                    {slot}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Navigation */}
        <footer className="setup-wizard-footer">
          <div className="setup-wizard-footer__left">
            {step > 1 && (
              <button
                type="button"
                className="btn btn--ghost setup-back-btn"
                onClick={goBack}
                disabled={saving}
              >
                <ArrowLeft size={16} />
                Back
              </button>
            )}
          </div>

          <div className="setup-wizard-footer__right">
            {step < 3 ? (
              <button
                type="button"
                className="btn btn--primary setup-next-btn"
                onClick={goNext}
              >
                Continue
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary setup-next-btn"
                onClick={finish}
                disabled={saving}
              >
                {saving ? 'Saving profile...' : 'Save & go to dashboard'}
                {!saving && <Check size={17} />}
              </button>
            )}
          </div>
        </footer>
      </section>

      <p className="setup-bottom-note">
        <Check size={14} />
        You can update your profile details anytime.
      </p>
    </main>
  )
}
