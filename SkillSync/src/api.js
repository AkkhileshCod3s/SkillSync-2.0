// ---------------------------------------------------------------------------
//  api.js  -  the ONLY file that talks to the database (Supabase).
//  Pages never call Supabase directly, so if the backend changes we edit
//  just this file.
//
//  Two ways of talking to the database:
//   1) READ  : supabase.from('table_or_view').select()   ->  SQL SELECT
//   2) WRITE : supabase.rpc('rpc_...')                    ->  stored procedure
// ---------------------------------------------------------------------------
import { getClient } from './lib/supabaseClient'

// Supabase always answers { data, error }. Turn "error" into a normal JS exception
// so the rest of the code can use try / catch.
function unwrap({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

const rpc = async (name, args = {}) => unwrap(await getClient().rpc(name, args))

export const api = {
  // ----- READ everything the app needs in one go (8 SELECTs in parallel) -----
  async getDb() {
    const sb = getClient()
    const [users, skills, userSkills, requests, sessions, reviews, plans, milestones] = await Promise.all([
      sb.from('v_user_profiles').select('*'),   // VIEW with average rating + session count
      sb.from('skills').select('*'),
      sb.from('user_skills').select('*'),
      sb.from('requests').select('*'),          // Row Level Security: only MY requests come back
      sb.from('v_session_details').select('*'), // VIEW with JOINs: only MY sessions come back
      sb.from('reviews').select('*'),
      sb.from('learning_plans').select('*'),
      sb.from('milestones').select('*'),
    ])
    // The keys below are the names normalize.js expects.
    return {
      users: unwrap(users),
      skills: unwrap(skills),
      user_skills: unwrap(userSkills),
      connection_requests: unwrap(requests),
      learning_sessions: unwrap(sessions),
      session_reviews: unwrap(reviews),
      learning_plans: unwrap(plans),
      learning_plan_milestones: unwrap(milestones),
    }
  },

  // ----- AUTH (Supabase Auth hashes the password and keeps the session) -----
  async getMyId() {
    const { data } = await getClient().auth.getSession()
    if (!data.session) return null          // nobody is logged in
    return rpc('rpc_ensure_profile')        // returns my user_id (creates the row if missing)
  },

  async signup({ name, email, password, college }) {
    const { data, error } = await getClient().auth.signUp({
      email,
      password,
      options: { data: { name, college } }, // saved as user_metadata, read by rpc_ensure_profile
    })
    if (error) throw new Error(error.message)
    if (!data.session) throw new Error('Account created. Please confirm your e-mail, then log in.')
    return { user_id: await rpc('rpc_ensure_profile') }
  },

  async login({ email, password }) {
    const { error } = await getClient().auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    return { user_id: await rpc('rpc_ensure_profile') }
  },

  async logout() {
    await getClient().auth.signOut()
  },

  // ----- WRITE (each one is a stored procedure) -----
  updateUser: (f) =>
    rpc('rpc_update_profile', {
      p_name: f.name, p_bio: f.bio, p_college: f.college, p_level: f.level, p_availability: f.availability,
    }),
  addSkill: (name, type) => rpc('rpc_add_skill', { p_skill_name: name, p_type: type }),
  removeSkill: (userSkillId) => rpc('rpc_remove_skill', { p_user_skill_id: Number(userSkillId) }),

  sendRequest: (receiverId) => rpc('rpc_send_request', { p_receiver_id: Number(receiverId) }),
  respondRequest: (id, accept) => rpc('rpc_respond_request', { p_request_id: Number(id), p_accept: accept }),
  cancelRequest: (id) => rpc('rpc_cancel_request', { p_request_id: Number(id) }),

  scheduleSession: ({ requestId, skillId, scheduledAt }) =>
    rpc('rpc_schedule_session', { p_request_id: Number(requestId), p_skill_id: Number(skillId), p_when: scheduledAt }),
  completeSession: (id) => rpc('rpc_complete_session', { p_session_id: Number(id) }),
  cancelSession: (id) => rpc('rpc_cancel_session', { p_session_id: Number(id) }),
  submitReview: ({ sessionId, revieweeId, rating, text }) =>
    rpc('rpc_submit_review', {
      p_session_id: Number(sessionId), p_reviewee_id: Number(revieweeId), p_rating: Number(rating), p_text: text,
    }),

  addMilestone: (text) => rpc('rpc_add_milestone', { p_text: text }),
  toggleMilestone: (id) => rpc('rpc_toggle_milestone', { p_milestone_id: Number(id) }),
  removeMilestone: (id) => rpc('rpc_remove_milestone', { p_milestone_id: Number(id) }),

  // ----- NEW FEATURES: chat, notifications, leaderboard -----
  // RLS guarantees we only ever receive messages where WE are sender or receiver.
  async getMessages(otherUserId) {
    const res = await getClient()
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${Number(otherUserId)},receiver_id.eq.${Number(otherUserId)}`)
      .order('created_at', { ascending: true })
    return unwrap(res)
  },
  sendMessage: (receiverId, body) => rpc('rpc_send_message', { p_receiver_id: Number(receiverId), p_body: body }),

  async getNotifications() {
    const res = await getClient().from('notifications').select('*').order('created_at', { ascending: false }).limit(15)
    return unwrap(res)
  },
  markNotificationsRead: () => rpc('rpc_mark_notifications_read'),

  async getLeaderboard() {
    return unwrap(await getClient().from('v_leaderboard').select('*').order('rank_no', { ascending: true }))
  },
}
