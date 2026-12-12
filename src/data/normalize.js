const sid = (v) => String(v)

const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'SS'

function badgesFor(sessionsCompleted, ratingAvg) {
  const badges = []
  if (sessionsCompleted >= 1) badges.push('First Swap')
  if (sessionsCompleted >= 10) badges.push('10 Sessions')
  if (sessionsCompleted >= 1 && ratingAvg >= 4.5) badges.push('Top Rated')
  return badges
}

export function normalizeDb(raw) {
  return {
    users: raw.users.map((u) => {
      const ratingAvg = u.rating_avg == null ? null : Number(u.rating_avg)
      const sessionsCompleted = Number(u.sessions_completed || 0)
      return {
        id: sid(u.user_id),
        name: u.name,
        email: u.email,
        college: u.college || '',
        bio: u.bio || '',
        avatarInitials: initialsOf(u.name),
        level: u.skill_level,
        availability: u.availability,
        ratingAvg,
        sessionsCompleted,
        badges: badgesFor(sessionsCompleted, ratingAvg),
      }
    }),
    skills: raw.skills.map((s) => ({ id: sid(s.skill_id), name: s.name })),
    userSkills: raw.user_skills.map((us) => ({
      id: sid(us.user_skill_id),
      user_id: sid(us.user_id),
      skill_id: sid(us.skill_id),
      type: us.skill_type,
    })),
    connections: raw.connection_requests.map((c) => ({
      id: sid(c.request_id),
      requester_id: sid(c.requester_id),
      receiver_id: sid(c.receiver_id),
      status: c.status,
      created_at: c.created_at,
    })),
    sessions: raw.learning_sessions.map((s) => ({
      id: sid(s.session_id),
      connection_id: sid(s.request_id),
      requester_id: sid(s.requester_id),
      receiver_id: sid(s.receiver_id),
      skill_id: sid(s.skill_id),
      scheduled_at: String(s.scheduled_at).replace(' ', 'T'),
      status: s.status,
      meeting_link: s.meeting_link || '',
    })),
    reviews: raw.session_reviews.map((r) => ({
      id: sid(r.review_id),
      session_id: sid(r.session_id),
      reviewer_id: sid(r.reviewer_id),
      reviewee_id: sid(r.reviewee_id),
      rating: Number(r.rating),
      comment: r.review_text || '',
      created_at: r.created_at,
    })),
    learningPlans: raw.learning_plans.map((p) => ({
      id: sid(p.plan_id),
      user_id: sid(p.user_id),
      title: p.title,
      created_at: p.created_at,
    })),
    planMilestones: raw.learning_plan_milestones.map((m) => ({
      id: sid(m.milestone_id),
      plan_id: sid(m.plan_id),
      description: m.milestone_text,
      done: Boolean(m.is_done),
      position: Number(m.step_no),
    })),
  }
}