const getConnections = (db) => db?.connections || db?.requests || []

export const userById = (db, userId) => {
  if (!db || !db.users) return null
  const u = db.users.find((user) => String(user.id) === String(userId))
  if (!u) return null
  const skills = skillsForUser(db, u.id)
  return {
    ...u,
    skills,
    teachSkills: (skills.teach || []).map((s) => s.name),
    learnSkills: (skills.learn || []).map((s) => s.name),
    rating: Number(u.ratingAvg ?? u.rating ?? 0),
    sessionsCount: Number(u.sessionsCompleted ?? u.sessionsCount ?? 0),
  }
}

export const skillNameById = (db, skillId) => {
  if (!db || !db.skills) return String(skillId)
  const s = db.skills.find((sk) => String(sk.id) === String(skillId))
  return s ? s.name : String(skillId)
}

export function skillsForUser(db, userId) {
  if (!db || !db.userSkills) return { teach: [], learn: [] }
  const uid = String(userId)
  const entries = db.userSkills.filter((e) => String(e.user_id) === uid)
  const mapEntry = (e) => ({
    ...e,
    name: skillNameById(db, e.skill_id),
  })
  return {
    teach: entries.filter((e) => e.type === 'teach').map(mapEntry),
    learn: entries.filter((e) => e.type === 'learn').map(mapEntry),
  }
}

export function computeMatch(db, meId, otherId) {
  if (!meId || String(meId) === String(otherId)) {
    return { score: 0, mutual: [], iLearnFromThem: [], iTeachThem: [], perfect: false }
  }
  const me = skillsForUser(db, meId)
  const them = skillsForUser(db, otherId)

  const myLearn = new Set(me.learn.map((s) => String(s.skill_id)))
  const myTeach = new Set(me.teach.map((s) => String(s.skill_id)))
  const theirTeach = new Set(them.teach.map((s) => String(s.skill_id)))
  const theirLearn = new Set(them.learn.map((s) => String(s.skill_id)))

  const iLearnFromThem = [...myLearn]
    .filter((id) => theirTeach.has(id))
    .map((id) => skillNameById(db, id))

  const iTeachThem = [...myTeach]
    .filter((id) => theirLearn.has(id))
    .map((id) => skillNameById(db, id))

  const denom = Math.max(myLearn.size + myTeach.size, 1)
  const overlap = iLearnFromThem.length + iTeachThem.length
  const bonus = iLearnFromThem.length > 0 && iTeachThem.length > 0 ? 15 : 0
  const raw = Math.round((overlap / denom) * 85) + bonus
  const score = Math.min(99, Math.max(overlap > 0 ? 52 : 18, raw))

  return {
    score,
    iLearnFromThem,
    iTeachThem,
    mutual: [...new Set([...iLearnFromThem, ...iTeachThem])],
    perfect: iLearnFromThem.length > 0 && iTeachThem.length > 0,
  }
}

export const matchScore = computeMatch

export function connectionBetween(db, meId, otherId) {
  const reqs = getConnections(db)
  const m = String(meId)
  const o = String(otherId)
  return reqs.find(
    (r) =>
      (String(r.requester_id) === m && String(r.receiver_id) === o) ||
      (String(r.requester_id) === o && String(r.receiver_id) === m)
  )
}

export function connectionsForUser(db, userId) {
  const reqs = getConnections(db)
  const uid = String(userId)
  return reqs
    .filter((r) => String(r.requester_id) === uid || String(r.receiver_id) === uid)
    .map((r) => ({
      ...r,
      requester: userById(db, r.requester_id),
      receiver: userById(db, r.receiver_id),
    }))
}

export function acceptedPartners(db, userId) {
  const reqs = getConnections(db)
  const uid = String(userId)
  return reqs
    .filter((r) => r.status === 'accepted' && (String(r.requester_id) === uid || String(r.receiver_id) === uid))
    .map((r) => {
      const partnerId = String(r.requester_id) === uid ? r.receiver_id : r.requester_id
      return { request: r, partner: userById(db, partnerId) }
    })
    .filter((x) => x.partner)
}

export function incomingRequests(db, userId) {
  const reqs = getConnections(db)
  const uid = String(userId)
  return reqs
    .filter((r) => r.status === 'pending' && String(r.receiver_id) === uid)
    .map((r) => ({ request: r, from: userById(db, r.requester_id) }))
    .filter((x) => x.from)
}

export function outgoingRequests(db, userId) {
  const reqs = getConnections(db)
  const uid = String(userId)
  return reqs
    .filter((r) => r.status === 'pending' && String(r.requester_id) === uid)
    .map((r) => ({ request: r, to: userById(db, r.receiver_id) }))
    .filter((x) => x.to)
}

export function buildSessionRows(db, userId) {
  const sessions = db?.sessions || []
  const reviews = db?.reviews || []
  const uid = String(userId)
  return sessions
    .filter((s) => String(s.requester_id) === uid || String(s.receiver_id) === uid)
    .map((s) => {
      const partnerId = String(s.requester_id) === uid ? s.receiver_id : s.requester_id
      const partner = userById(db, partnerId)
      const skillName = skillNameById(db, s.skill_id)
      const myReview = reviews.find(
        (r) => String(r.session_id) === String(s.id) && String(r.reviewer_id) === uid
      )
      return {
        ...s,
        partner,
        skill: skillName,
        skillName,
        myReview,
      }
    })
    .filter((s) => s.partner)
}

export function reviewsForUser(db, userId) {
  const reviews = db?.reviews || []
  const uid = String(userId)
  return reviews
    .filter((r) => String(r.reviewee_id) === uid)
    .map((r) => ({ ...r, reviewer: userById(db, r.reviewer_id) }))
    .filter((r) => r.reviewer)
}

export function planForUser(db, userId) {
  const plans = db?.learningPlans || []
  const milestones = db?.planMilestones || []
  const uid = String(userId)

  const plan = plans.find((p) => String(p.user_id) === uid) || {
    id: null,
    user_id: userId,
    title: 'My Learning Plan',
    created_at: '',
  }
  const userMilestones = plan.id
    ? milestones
        .filter((m) => String(m.plan_id) === String(plan.id))
        .sort((a, b) => (Number(a.position || a.step_no || 0) - Number(b.position || b.step_no || 0)))
    : []
  return { plan, milestones: userMilestones }
}

export function allSkillNames(db) {
  if (!db || !db.skills) return []
  return db.skills.map((s) => s.name).sort((a, b) => a.localeCompare(b))
}

export function buildUserProfiles(db) {
  if (!db || !db.users) return []
  return db.users.map((user) => {
    const skills = skillsForUser(db, user.id)
    return {
      ...user,
      skills,
      teachSkills: (skills.teach || []).map((s) => s.name),
      learnSkills: (skills.learn || []).map((s) => s.name),
      rating: Number(user.ratingAvg ?? user.rating ?? 0),
      sessionsCount: Number(user.sessionsCompleted ?? user.sessionsCount ?? 0),
    }
  })
}

export function uniqueValues(items = [], key) {
  if (!Array.isArray(items)) return []
  const values = items.map((item) => item[key]).filter(Boolean)
  return [...new Set(values)].sort()
}

export function filterProfiles(arg1, arg2, arg3) {
  let profiles = Array.isArray(arg1) ? arg1 : Array.isArray(arg2) ? arg2 : []
  let filters = (arg3 && typeof arg3 === 'object')
    ? arg3
    : (arg2 && typeof arg2 === 'object' && !Array.isArray(arg2))
    ? arg2
    : (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1))
    ? arg1
    : {}

  const { query = '', skill = '', level = '', availability = '', college = '', mutualOnly = false } = filters

  const q = (query || '').trim().toLowerCase()
  const sk = (skill || '').trim().toLowerCase()

  return profiles.filter((p) => {
    if (mutualOnly && !p.match?.perfect) return false
    if (level && level !== 'All' && p.level !== level) return false
    if (availability && p.availability !== availability) return false
    if (college && p.college !== college) return false

    const teachNames = (p.skills?.teach || []).map((s) => s.name.toLowerCase())
    const learnNames = (p.skills?.learn || []).map((s) => s.name.toLowerCase())
    const allSkills = [...teachNames, ...learnNames]

    if (sk && !allSkills.some((name) => name.includes(sk))) return false

    if (q) {
      const hay = [p.name, p.college, p.bio, p.level, ...allSkills]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }

    return true
  })
}
