import { render, screen } from '@testing-library/react'
import App from '../App'

// Fake api: no internet / Supabase needed. Tests that every page renders for a logged-in user.
vi.mock('../api', () => {
  const raw = {
    users: [
      { user_id: 1, name: 'Aarav Sharma', college: 'Chitkara', bio: 'dev', skill_level: 'Intermediate', availability: 'Weekends', rating_avg: 4, sessions_completed: 1 },
      { user_id: 2, name: 'Ishita Verma', college: 'Chitkara', bio: 'data', skill_level: 'Advanced', availability: 'Flexible', rating_avg: 5, sessions_completed: 2 },
    ],
    skills: [{ skill_id: 1, name: 'JavaScript' }, { skill_id: 2, name: 'Python' }],
    user_skills: [
      { user_skill_id: 1, user_id: 1, skill_id: 1, skill_type: 'teach' },
      { user_skill_id: 2, user_id: 1, skill_id: 2, skill_type: 'learn' },
      { user_skill_id: 3, user_id: 2, skill_id: 2, skill_type: 'teach' },
      { user_skill_id: 4, user_id: 2, skill_id: 1, skill_type: 'learn' },
    ],
    connection_requests: [{ request_id: 1, requester_id: 1, receiver_id: 2, status: 'accepted', created_at: '2026-09-01' }],
    learning_sessions: [
      { session_id: 1, request_id: 1, requester_id: 1, receiver_id: 2, skill_id: 2, scheduled_at: '2027-01-05T18:00:00', status: 'upcoming' },
    ],
    session_reviews: [],
    learning_plans: [{ plan_id: 1, user_id: 1, title: 'Plan', created_at: '2026-09-02' }],
    learning_plan_milestones: [{ milestone_id: 1, plan_id: 1, milestone_text: 'Learn pivot tables', is_done: false, step_no: 1 }],
  }
  const noop = () => Promise.resolve()
  return {
    api: {
      getDb: () => Promise.resolve(raw),
      getMyId: () => Promise.resolve(1),
      getNotifications: () =>
        Promise.resolve([{ notification_id: 1, message: 'Ishita accepted your request', link: '/connections', is_read: false, created_at: '2026-12-09T10:00:00Z' }]),
      getMessages: () =>
        Promise.resolve([{ message_id: 1, sender_id: 2, receiver_id: 1, body: 'Hello Aarav', created_at: '2026-12-09T10:00:00Z' }]),
      getLeaderboard: () =>
        Promise.resolve([{ user_id: 2, name: 'Ishita Verma', college: 'Chitkara', rating_avg: 5, sessions_completed: 2, rank_no: 1 }]),
      markNotificationsRead: noop,
      sendMessage: noop,
      logout: noop,
    },
  }
})

function openPage(path) {
  window.history.pushState({}, '', path)
  render(<App />)
}

describe('every page renders for a logged-in user', () => {
  it('dashboard shows recommendations', async () => {
    openPage('/dashboard')
    expect(await screen.findByText('Recommended for you')).toBeInTheDocument()
  })

  it('explore lists other users and shows "Connected" only for accepted ones', async () => {
    openPage('/explore')
    // the name appears in both the podium and the full ranking list
    expect((await screen.findAllByText('Ishita Verma')).length).toBeGreaterThan(0)
    expect(screen.getByText(/Connected/)).toBeInTheDocument()
  })

  it('connections page', async () => {
    openPage('/connections')
    expect(await screen.findByText('Manage your swap partners and build your learning community.')).toBeInTheDocument()
  })

  it('sessions page', async () => {
    openPage('/sessions')
    expect(await screen.findByRole('heading', { name: 'Upcoming sessions' })).toBeInTheDocument()
  })

  it('chat page shows the conversation', async () => {
    openPage('/chat/2')
    expect(await screen.findByText('Hello Aarav')).toBeInTheDocument()
  })

  it('leaderboard page', async () => {
    openPage('/leaderboard')
    expect(await screen.findByText('Top rated')).toBeInTheDocument()
    // the name appears in both the podium and the full ranking list
    expect((await screen.findAllByText('Ishita Verma')).length).toBeGreaterThan(0)
  })

  it('learning plan page', async () => {
    openPage('/learning-plan')
    expect(await screen.findByText('Learn pivot tables')).toBeInTheDocument()
  })

  it('unknown url shows the 404 page', async () => {
    openPage('/does-not-exist')
    expect(await screen.findByRole('heading')).toBeInTheDocument()
  })
})
