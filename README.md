<div align="center">
 
<img src="src/assets/logo-icon.png" alt="SkillSync logo" width="90" />
 
# SkillSync
 
**Skill swap, not skill shop.**
A free peer-to-peer platform where students trade skills instead of paying for courses.
 
[**Live Demo**](https://skillsync-in.vercel.app/) · [Report a Bug](https://github.com/AkkhileshCod3s/SkillSync-2.0/issues) · [Request a Feature](https://github.com/AkkhileshCod3s/SkillSync-2.0/issues)
 
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)
 
</div>
 
---
 
## About the Project
 
Students often struggle with four things: learning is costly, it is hard to find peers who can teach you, help rarely flows both ways, and it is difficult to stay on track.
 
SkillSync addresses each of these. You list the skills you can **teach** and the skills you want to **learn**. SkillSync matches you with people whose skills complement yours, you send a connection request, and then you schedule swap sessions, chat, and track your progress. Nobody pays.
 
> **List → Match → Connect → Swap**
 
## Features
 
| Feature | Description |
| --- | --- |
| **Smart matching** | Every profile gets a match percentage against you, with a *Perfect Match* / *Mutual swap* badge when skills fit both ways. |
| **Explore** | Search any skill and filter by level, availability and college. Sort by best match. |
| **Connections** | Send, accept, decline or cancel connection requests (Pending Sent, Pending Received, Accepted). |
| **Sessions** | Schedule a session with an accepted connection, join the meeting, mark it complete and leave a 1 to 5 review. |
| **Messages** | Chat with people whose connection request is accepted. |
| **Learning plans** | Add milestones, tick them off and watch a progress bar grow. |
| **Dashboard** | Upcoming sessions, pending requests and recommended people in one place. |
| **Leaderboard** | Top rated and most sessions rankings with a top-three podium. |
| **Notifications** | Automatic alerts (created by database triggers) when requests and sessions change. |
| **Profiles** | Public profile with skills, average rating and community feedback. |
| **Secure by design** | Supabase Auth plus Row Level Security on every table. |
 
## Screenshots
 
| Landing | Sign up |
| :---: | :---: |
| ![Landing](docs/screenshots/landing.png) | ![Sign up](docs/screenshots/signup.png) |
 
| Explore | Connections |
| :---: | :---: |
| ![Explore](docs/screenshots/explore.png) | ![Connections](docs/screenshots/connections.png) |
 
| Sessions | Messages |
| :---: | :---: |
| ![Sessions](docs/screenshots/sessions.png) | ![Messages](docs/screenshots/messages.png) |
 
| Leaderboard | Profile |
| :---: | :---: |
| ![Leaderboard](docs/screenshots/leaderboard.png) | ![Profile](docs/screenshots/profile.png) |
 
<details>
<summary>Login page</summary>
 
![Login](docs/screenshots/login.png)
 
</details>
 
## How Matching Works
 
The match score is computed in [`src/data/logic.js`](src/data/logic.js):
 
1. **Learn from them:** skills you want to learn that they teach.
2. **Teach them:** skills you teach that they want to learn.
3. **Score:** `round(overlap / your skills × 85)`.
4. **Mutual bonus:** `+15` when skills match in both directions.
5. The result is capped at **99%**.
 
**Example (demo data):** Aarav teaches JavaScript and UI Design and wants Python and Data Analysis. Ishita teaches Python and Data Analysis and wants JavaScript and UI Design. All 4 skills overlap, so `round(4/4 × 85) + 15 = 100`, capped at **99%** (Perfect Match).
 
## Tech Stack
 
| Layer | Technology |
| --- | --- |
| Frontend | React 18, JavaScript (ES modules), HTML5, CSS3 |
| Routing and UI | React Router 6, Lucide React icons |
| Backend | Supabase (PostgreSQL, Auth, Row Level Security) |
| Build tooling | Vite 5, npm |
| Testing | Vitest, React Testing Library, jsdom |
| Hosting | Vercel (app), GitHub (source) |
 
## Architecture
 
```
Browser (React 18 + Vite, hosted on Vercel)
        │   supabase-js over HTTPS
        ▼
Supabase
 ├── Auth            email + password
 ├── PostgreSQL      10 tables, 5 views
 ├── RPC functions   16 rpc_* functions (all writes)
 └── Triggers + RLS  business rules and security
```
 
- **Reads** go through tables and views.
- **Writes** go only through `rpc_*` functions, so every rule is enforced in the database and not just in the UI.
- Pages are lazy-loaded (code splitting) with skeleton loaders and an error boundary on every route.
 
## Database Design
 
The schema lives in [`database/01_schema.sql`](database/01_schema.sql) and the ER diagram is in [`database/SkillSync_ER_Diagram.svg`](database/SkillSync_ER_Diagram.svg).
 
- **10 tables:** `users`, `skills`, `user_skills`, `requests`, `sessions`, `reviews`, `learning_plans`, `milestones`, `messages`, `notifications` (linked to Supabase Auth through `users.auth_id`).
- **5 views**, **8 triggers**, **16 `rpc_*` functions**, 4 helper functions and 5 indexes.
- **Row Level Security** is enabled on all 10 tables.
- **Rules enforced in the database:** no request to yourself, no duplicate requests, sessions only for accepted connections, reviews only for completed sessions, ratings from 1 to 5, and no empty or self-addressed messages.
 
![ER diagram](database/SkillSync_ER_Diagram.svg)
 
## Getting Started
 
### Prerequisites
 
- [Node.js](https://nodejs.org/) 18 or newer
- A free [Supabase](https://supabase.com/) project
 
### 1. Clone the repository
 
```bash
git clone https://github.com/AkkhileshCod3s/SkillSync-2.0.git
cd SkillSync-2.0
```
 
### 2. Install dependencies
 
```bash
npm install
```
 
### 3. Set up the database
 
Open your Supabase project, go to **SQL Editor**, and run the scripts in this order:
 
1. [`database/01_schema.sql`](database/01_schema.sql): creates tables, views, triggers, RPC functions and security policies.
2. [`database/02_seed.sql`](database/02_seed.sql): adds demo profiles, skills, requests and sessions (optional but recommended).
3. [`database/03_fix_anon_access.sql`](database/03_fix_anon_access.sql): only for a database that was deployed **before** this patch existed. It lets logged-out visitors load public pages. Safe to run more than once.
 
### 4. Configure environment variables
 
Copy the example file and fill in the two values from **Supabase → Project Settings → API**:
 
```bash
cp .env.example .env
```
 
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```
 
> **Never** put the `service_role` key in this file. Anything starting with `VITE_` is visible in the browser.
 
### 5. Run the app
 
```bash
npm run dev
```
 
Open the URL printed in the terminal (usually http://localhost:5173).
 
> The seeded demo profiles are sample data for browsing and matching. To log in, create your own account from the **Sign up** page. Depending on your Supabase Auth settings you may need to confirm your email first.
 
## Available Scripts
 
| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the Vitest test suite once |
 
## Project Structure
 
```
SkillSync-2.0/
├── database/
│   ├── 01_schema.sql              # tables, views, triggers, RPCs, RLS
│   ├── 02_seed.sql                # demo data
│   ├── 03_fix_anon_access.sql     # patch for already deployed databases
│   └── SkillSync_ER_Diagram.svg   # ER diagram
├── docs/screenshots/              # images used in this README
├── src/
│   ├── api.js                     # all Supabase calls (views for reads, rpc_* for writes)
│   ├── App.jsx                    # routes (lazy-loaded pages)
│   ├── AppContext.jsx             # app state and auth
│   ├── ToastContext.jsx           # toast notifications
│   ├── components/                # Navbar, MatchCard, SessionCard, ErrorBoundary, ...
│   ├── data/                      # matching logic and data normalisation
│   ├── hooks/
│   ├── lib/supabaseClient.js      # Supabase client
│   ├── pages/                     # Landing, Login, Signup, Explore, Dashboard, ...
│   └── __tests__/                 # unit, component and smoke tests
├── .env.example
├── vercel.json                    # SPA rewrite so deep links work
├── vite.config.js
└── package.json
```
 
## Routes
 
| Path | Page | Access |
| --- | --- | --- |
| `/` | Landing | Public |
| `/login`, `/signup` | Authentication | Public |
| `/explore` | Explore profiles | Public |
| `/leaderboard` | Leaderboard | Public |
| `/profile/:id` | Any member's profile | Public |
| `/profile-setup` | Choose skills to teach and learn | Logged in |
| `/dashboard` | Dashboard | Logged in |
| `/profile` | My profile | Logged in |
| `/connections` | Connection requests and partners | Logged in |
| `/sessions` | Schedule and review sessions | Logged in |
| `/chat`, `/chat/:partnerId` | Messages | Logged in |
| `/learning-plan` | Milestones and progress | Logged in |
 
## Testing
 
The project has **25 automated tests across 5 files** using Vitest and React Testing Library:
 
| File | Covers |
| --- | --- |
| `logic.test.js` | Matching score logic |
| `validators.test.js` | Form validators |
| `FormField.test.jsx` | Form field component |
| `Toast.test.jsx` | Toast notifications |
| `pages.smoke.test.jsx` | Smoke tests for pages |
 
```bash
npm test
```
 
## Deployment
 
The app is deployed on **Vercel**: https://skillsync-in.vercel.app/
 
1. Push the repository to GitHub and import it in Vercel (the Vite preset is detected automatically).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
3. Deploy. [`vercel.json`](vercel.json) rewrites all paths to `index.html` so React Router deep links work.
 
## Future Scope
 
- Email and push notifications
- Built-in video sessions
- Smarter matching that weighs skill level and availability
- Mobile app (Android and iOS)
- Multi-campus network across colleges
- Badges and achievements for teaching and learning streaks
 
 
<div align="center">
 
Made with care by students, for students. If you like the project, please give it a ⭐
 
</div>
 