
import { useState } from 'react'
import { useApp } from '../AppContext'
import { useToast } from '../ToastContext'
import { planForUser } from '../data/logic'
import { Button, ProgressBar } from '../components/ui'
import Reveal from '../components/Reveal'
import Doodle from '../components/Doodle'
import {
  StarOutlineIcon,
  SquiggleIcon,
  LoopIcon,
  BookIcon,
} from '../components/doodleIcons'

export default function LearningPlan() {
  const { db, currentUserId, actions } = useApp()
  const toast = useToast()

  const uid = currentUserId || (db.users[0]?.id || '1')
  const { plan, milestones } = planForUser(db, uid)

  const [newMilestone, setNewMilestone] = useState('')
  const [adding, setAdding] = useState(false)

  const done = milestones.filter((milestone) => milestone.done).length
  const total = milestones.length
  const remaining = total - done
  const pct = total ? (done / total) * 100 : 0

  const add = async (event) => {
    event.preventDefault()

    const description = newMilestone.trim()

    if (!description || adding) return

    setAdding(true)

    try {
      const result = await actions.addMilestone(description)

      if (result?.ok) {
        setNewMilestone('')
      } else {
        toast.error(result?.error || 'Unable to add milestone.')
      }
    } catch (error) {
      toast.error(error?.message || 'Unable to add milestone.')
    } finally {
      setAdding(false)
    }
  }

  const toggle = async (id) => {
    try {
      await actions.toggleMilestone(id)
    } catch (error) {
      toast.error(error?.message || 'Unable to update milestone.')
    }
  }

  const remove = async (id) => {
    try {
      await actions.removeMilestone(id)
    } catch (error) {
      toast.error(error?.message || 'Unable to remove milestone.')
    }
  }

  return (
    <main className="sec sec--cream learning-plan-page">
      <Doodle
        icon={StarOutlineIcon}
        desktop={{ top: 8, right: 24, size: 34, rotate: 8 }}
        opacity={0.15}
      />

      <Doodle
        icon={SquiggleIcon}
        desktop={{ bottom: 24, left: 24, size: 48, rotate: -4 }}
        opacity={0.15}
      />

      <Doodle
        icon={LoopIcon}
        desktop={{ top: '45%', right: 40, size: 26, rotate: 12 }}
        opacity={0.12}
      />

      <Doodle
        icon={BookIcon}
        desktop={{ bottom: '20%', left: 32, size: 30, rotate: 8 }}
        opacity={0.12}
      />

      <div className="page page--narrow section learning-plan-content">
        <Reveal delay={0}>
          <header className="learning-plan-header">
            <div>
              <span className="learning-plan-eyebrow">
                YOUR PERSONAL GROWTH JOURNEY
              </span>

              <h1 className="page-heading">Learning Plan</h1>

              <p className="page-sub">
                Set milestones, track your progress and keep moving forward.
              </p>
            </div>

            <div className="learning-plan-header__icon" aria-hidden="true">
              <BookIcon />
            </div>
          </header>
        </Reveal>

        <Reveal delay={80}>
          <section className="sticky-card sticky-card--bordered plan-card learning-plan-card">
            <div className="learning-plan-overview">
              <div className="plan-head learning-plan-overview__heading">
                <div>
                  <span className="learning-plan-label">CURRENT PLAN</span>
                  <h2 className="section-sub">{plan.title}</h2>
                </div>

                <span className="learning-plan-percentage">
                  {Math.round(pct)}%
                </span>
              </div>

              <ProgressBar value={pct} />

              <div className="learning-plan-stats">
                <div className="learning-plan-stat">
                  <span className="learning-plan-stat__number">{total}</span>
                  <span className="learning-plan-stat__label">Total tasks</span>
                </div>

                <div className="learning-plan-stat">
                  <span className="learning-plan-stat__number">{done}</span>
                  <span className="learning-plan-stat__label">Completed</span>
                </div>

                <div className="learning-plan-stat">
                  <span className="learning-plan-stat__number">{remaining}</span>
                  <span className="learning-plan-stat__label">Remaining</span>
                </div>
              </div>
            </div>

            <div className="learning-plan-milestones">
              <div className="learning-plan-section-heading">
                <div>
                  <h3>Your milestones</h3>
                  <p>Check off each task as you complete it.</p>
                </div>

                <span className="learning-plan-count">
                  {done}/{total}
                </span>
              </div>

              {milestones.length > 0 ? (
                <div className="plan-list learning-plan-list">
                  {milestones.map((milestone, index) => (
                    <Reveal
                      key={milestone.id}
                      delay={Math.min(index * 65, 350)}
                    >
                      <article
                        className={`plan-item learning-plan-item ${
                          milestone.done ? 'plan-item--done' : ''
                        }`}
                      >
                        <label className="plan-item__label learning-plan-item__label">
                          <input
                            type="checkbox"
                            checked={milestone.done}
                            onChange={() => toggle(milestone.id)}
                            aria-label={`Mark ${milestone.description} ${
                              milestone.done ? 'incomplete' : 'complete'
                            }`}
                          />

                          <span className="learning-plan-item__text">
                            {milestone.description}
                          </span>
                        </label>

                        <button
                          type="button"
                          className="plan-item__remove learning-plan-item__remove"
                          aria-label={`Remove ${milestone.description}`}
                          title="Remove milestone"
                          onClick={() => remove(milestone.id)}
                        >
                          ×
                        </button>
                      </article>
                    </Reveal>
                  ))}
                </div>
              ) : (
                <div className="learning-plan-empty">
                  <span aria-hidden="true">✦</span>
                  <h3>Your journey starts here</h3>
                  <p>
                    Add your first milestone below and start tracking your
                    learning progress.
                  </p>
                </div>
              )}
            </div>

            <div className="learning-plan-add-section">
              <div className="learning-plan-section-heading">
                <div>
                  <h3>Add a milestone</h3>
                  <p>Break your learning goal into smaller steps.</p>
                </div>
              </div>

              <form onSubmit={add} className="plan-add learning-plan-add">
                <input
                  type="text"
                  placeholder="e.g. Complete JavaScript fundamentals"
                  value={newMilestone}
                  onChange={(event) => setNewMilestone(event.target.value)}
                  maxLength={120}
                  aria-label="New milestone description"
                />

                <Button
                  variant="primary-compact"
                  arrow
                  type="submit"
                  disabled={!newMilestone.trim() || adding}
                >
                  {adding ? 'Adding...' : 'Add milestone'}
                </Button>
              </form>
            </div>
          </section>
        </Reveal>

        {total > 0 && done === total && (
          <Reveal delay={150}>
            <div className="learning-plan-complete">
              <span aria-hidden="true">✦</span>
              <div>
                <strong>All milestones completed!</strong>
                <p>Great work! You've completed every task in this plan.</p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </main>
  )
}
