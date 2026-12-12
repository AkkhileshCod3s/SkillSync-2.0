import { computeMatch, filterProfiles, planForUser, connectionBetween } from '../data/logic'

// A tiny fake database in the SAME shape that normalizeDb() produces.
const db = {
  users: [
    { id: '1', name: 'Aarav' },
    { id: '2', name: 'Ishita' },
    { id: '3', name: 'Simran' },
  ],
  skills: [
    { id: '1', name: 'JavaScript' },
    { id: '2', name: 'Python' },
    { id: '3', name: 'Yoga' },
  ],
  userSkills: [
    { id: 'a', user_id: '1', skill_id: '1', type: 'teach' },
    { id: 'b', user_id: '1', skill_id: '2', type: 'learn' },
    { id: 'c', user_id: '2', skill_id: '2', type: 'teach' },
    { id: 'd', user_id: '2', skill_id: '1', type: 'learn' },
    { id: 'e', user_id: '3', skill_id: '3', type: 'teach' },
  ],
  connections: [{ id: '10', requester_id: '1', receiver_id: '2', status: 'accepted' }],
  learningPlans: [{ id: '5', user_id: '1', title: 'Plan' }],
  planMilestones: [
    { id: 'm2', plan_id: '5', description: 'second', position: 2 },
    { id: 'm1', plan_id: '5', description: 'first', position: 1 },
  ],
}

describe('computeMatch', () => {
  it('finds a perfect mutual swap', () => {
    const m = computeMatch(db, '1', '2')
    expect(m.perfect).toBe(true)
    expect(m.iLearnFromThem).toEqual(['Python'])
    expect(m.iTeachThem).toEqual(['JavaScript'])
    expect(m.score).toBeGreaterThan(90)
  })

  it('gives a low score when nothing matches', () => {
    const m = computeMatch(db, '1', '3')
    expect(m.perfect).toBe(false)
    expect(m.score).toBe(18)
  })

  it('returns 0 when comparing a user with himself', () => {
    expect(computeMatch(db, '1', '1').score).toBe(0)
  })
})

describe('filterProfiles', () => {
  const profiles = [
    { id: '1', name: 'Aarav', level: 'Intermediate', skills: { teach: [{ name: 'JavaScript' }], learn: [] } },
    { id: '2', name: 'Ishita', level: 'Advanced', skills: { teach: [{ name: 'Python' }], learn: [] } },
  ]

  it('filters by skill text', () => {
    expect(filterProfiles(profiles, { skill: 'pyth' }).map((p) => p.id)).toEqual(['2'])
  })

  it('filters by level', () => {
    expect(filterProfiles(profiles, { level: 'Intermediate' }).map((p) => p.id)).toEqual(['1'])
  })

  it('returns everybody when no filter is set', () => {
    expect(filterProfiles(profiles, {})).toHaveLength(2)
  })
})

describe('other helpers', () => {
  it('connectionBetween works in both directions', () => {
    expect(connectionBetween(db, '2', '1').id).toBe('10')
    expect(connectionBetween(db, '1', '3')).toBeUndefined()
  })

  it('planForUser sorts milestones by position', () => {
    const { milestones } = planForUser(db, '1')
    expect(milestones.map((m) => m.description)).toEqual(['first', 'second'])
  })
})
