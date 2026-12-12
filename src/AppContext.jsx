import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'
import { normalizeDb } from './data/normalize'

// Global state shared by every page (Context API):
//   db            -> all data loaded from Supabase (users, skills, requests, ...)
//   currentUserId -> who is logged in (null if nobody)
//   actions       -> functions the pages call (login, sendRequest, ...)
const AppContext = createContext(null)

const EMPTY_DB = {
  users: [],
  skills: [],
  userSkills: [],
  connections: [],
  sessions: [],
  reviews: [],
  learningPlans: [],
  planMilestones: [],
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(EMPTY_DB)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUserId, setCurrentUserId] = useState(null)

  // load all data from Supabase and keep it in state
  const refresh = useCallback(async () => {
    try {
      setDb(normalizeDb(await api.getDb()))
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // runs once when the app opens: "is someone already logged in?" then load the data
  useEffect(() => {
    async function start() {
      try {
        const id = await api.getMyId()
        setCurrentUserId(id ? String(id) : null)
      } catch {
        setCurrentUserId(null)
      }
      await refresh()
    }
    start()
  }, [refresh])

  // run(call): do a database change, reload the data, return { ok, error } for the page
  const run = useCallback(
    async (call) => {
      try {
        const data = await call()
        await refresh()
        return { ok: true, data }
      } catch (e) {
        return { ok: false, error: e.message }
      }
    },
    [refresh]
  )

  const actions = useMemo(
    () => ({
      async signUp({ name, email, password, college }) {
        try {
          const { user_id } = await api.signup({
            name: name.trim(),
            email: email.trim(),
            password,
            college: college.trim() || 'Chitkara University',
          })
          setCurrentUserId(String(user_id))
          await refresh()
          return { ok: true }
        } catch (e) {
          return { ok: false, error: e.message }
        }
      },

      async login({ email, password }) {
        try {
          const { user_id } = await api.login({ email: email.trim(), password })
          setCurrentUserId(String(user_id))
          await refresh()
          return { ok: true }
        } catch (e) {
          return { ok: false, error: e.message }
        }
      },

      async logout() {
        await api.logout()
        setCurrentUserId(null)
        await refresh() // reload so private data (requests, sessions) disappears
      },

      saveProfileFields: (fields) => run(() => api.updateUser(fields)),
      addSkill: (name, type) => run(() => api.addSkill(name.trim(), type)),
      removeSkill: (userSkillId) => run(() => api.removeSkill(userSkillId)),

      requestConnection: (partnerId) => run(() => api.sendRequest(partnerId)),
      respondToConnection: (requestId, accept) => run(() => api.respondRequest(requestId, accept)),
      cancelRequest: (requestId) => run(() => api.cancelRequest(requestId)),

      scheduleSession({ partnerId, skillId, scheduledAt }) {
        const conn = db.connections.find(
          (c) =>
            c.status === 'accepted' &&
            ((c.requester_id === currentUserId && c.receiver_id === String(partnerId)) ||
              (c.requester_id === String(partnerId) && c.receiver_id === currentUserId))
        )
        if (!conn) return Promise.resolve({ ok: false, error: 'You are not connected with this person yet.' })
        return run(() => api.scheduleSession({ requestId: conn.id, skillId, scheduledAt }))
      },
      completeSession: (sessionId) => run(() => api.completeSession(sessionId)),
      cancelSession: (sessionId) => run(() => api.cancelSession(sessionId)),

      submitReview: ({ sessionId, revieweeId, rating, comment }) =>
        run(() => api.submitReview({ sessionId, revieweeId, rating, text: comment })),

      addMilestone: (text) => run(() => api.addMilestone(text)),
      toggleMilestone: (id) => run(() => api.toggleMilestone(id)),
      removeMilestone: (id) => run(() => api.removeMilestone(id)),

      reload: refresh,
    }),
    [run, refresh, db, currentUserId]
  )

  const value = useMemo(
    () => ({ db, currentUserId, loading, error, refresh, actions }),
    [db, currentUserId, loading, error, refresh, actions]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
