# ProjectFlow — Premium Kanban & Issue Tracker

A polished, production-style project management app built with React. Multiple
projects, a drag-and-drop Kanban board, full issue CRUD with comments and
attachments, team administration, and a command palette — all persisted locally
so it runs instantly with no backend.

![stack](https://img.shields.io/badge/React_19-Vite_8-Tailwind_3-informational)

---

## Quick start

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

**Default account** — username `admin`, password `1234`.

### Other scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR on port 5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | oxlint over the source tree |
| `npm run check:imports` | Verifies every relative import resolves to a real file |
| `npm run check` | Import check + lint + build |

---

## Features

### Authentication & profiles
- Glass-morphism login with gradient background, show/hide password, remember me, validation and a loading state.
- Session persisted to `localStorage` and restored on reload.
- Profile modal: change display name, job title, email, upload a profile picture (with preview before saving and size/type validation), and change your password (current password verified).
- Admin-only member management: add, edit and remove users, set roles, upload avatars.

### Projects
- Create, edit and delete projects with name, short key, description, colour, icon and owner.
- Every project keeps its own issues, comments and activity history.
- Switch the active project from the sidebar or the navbar dropdown.

### Kanban board
- Four columns — **To Do**, **Running**, **Complete**, **Checked & Approved** — with live counts and per-column add buttons.
- Drag and drop between and within columns, with a floating drag overlay, destination-column highlight and animated card placement.
- Full **keyboard drag support**: focus a card's grip handle, press <kbd>Space</kbd> to pick up, arrow keys to move, <kbd>Space</kbd> to drop, <kbd>Esc</kbd> to cancel.
- Mobile quick-move buttons on cards, plus status tabs on small screens.
- Card shows title, description, priority badge, assignee avatar, attachment and comment counts, relative timestamps and the issue key (`PFW-001`).

### Issues
- Create issues with title, description, priority, status, assignee and image attachments.
- Spacious detail modal: full description, attachment previews with zoom, threaded discussion, and a right rail with status/priority/assignee pickers, created/updated timestamps and a readable activity history.
- Edit and delete (with confirmation), comment counter, timestamped comments.

### Dashboard
- Animated statistic cards (projects, issues, in progress, completed, pending approval, assigned to me) with progress bars.
- Recent activity timeline, recently updated issues, per-project progress bars and a team workload chart.

### Command palette
<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> opens a fuzzy-search launcher for projects, issues and navigation actions.

### Theming & polish
- Dark and light themes built on CSS custom properties, applied before first paint so there is no flash of the wrong theme.
- Framer Motion throughout: page transitions, modal spring entrances/exits, animated dropdowns, toast notifications, animated counters and hover elevation.
- Fully responsive: collapsible sidebar on desktop, a drawer on mobile, horizontally scrollable board columns and touch-friendly controls.
- Accessible focus rings, labelled controls, `prefers-reduced-motion` support.

---

## Tech stack

| Concern | Choice |
| --- | --- |
| Build tool | Vite 8 |
| UI | React 19 |
| Styling | Tailwind CSS 3 (CSS-variable theming) |
| Animation | Framer Motion |
| Icons | Lucide React |
| Drag & drop | @dnd-kit (core + sortable) |
| Routing | React Router |
| State | Context API |
| Persistence | `localStorage` (data) + IndexedDB (image blobs) |
| IDs | `uuid` |

---

## Project structure

```
src/
├── components/
│   ├── AppLayout.jsx        # shell: navbar + sidebar + routed content
│   ├── CommandPalette.jsx   # Ctrl+K launcher
│   ├── CreateIssueModal.jsx
│   ├── DashboardStats.jsx
│   ├── IssueCard.jsx
│   ├── IssueList.jsx
│   ├── IssueModal.jsx
│   ├── KanbanBoard.jsx      # dnd-kit context + drag overlay
│   ├── KanbanColumn.jsx
│   ├── Navbar.jsx
│   ├── ProfileModal.jsx
│   ├── ProjectCard.jsx
│   ├── ProjectModal.jsx
│   ├── ProtectedRoute.jsx
│   ├── Sidebar.jsx
│   ├── UserManagement.jsx
│   └── ui/                  # Modal, ConfirmDialog, Toaster, Dropdown, Avatar, Badges, …
├── context/
│   ├── AuthContext.jsx      # users, session, roles
│   ├── BoardContext.jsx     # projects, issues, comments, activity
│   ├── ThemeContext.jsx
│   ├── ToastContext.jsx
│   └── UIContext.jsx        # modals, command palette, sidebar state
├── hooks/
├── pages/                   # Login, Dashboard, Board, Issues, Projects, Team, Settings
├── utils/
│   ├── constants.js         # statuses, priorities, roles, limits
│   ├── format.js            # dates, initials, percentages
│   ├── imageDb.js           # IndexedDB blob store
│   ├── seed.js              # bootstrap account + seed versioning
│   └── storage.js           # localStorage helpers
├── App.jsx
├── index.css
└── main.jsx
```

---

## Data & storage

- **Projects, issues, comments, activity, notifications and users** live in
  `localStorage` under the `pf.*` keys and are written on every change.
- **Images** (avatars and attachments) are stored as blobs in **IndexedDB**
  (`projectflow-media`), so large binaries never bloat `localStorage`. Object
  URLs are cached and revoked as needed.
- **The workspace starts empty.** A fresh install contains exactly one account
  — the bootstrap administrator — and no projects, issues, comments or activity.
  Everything else is created by the user from the UI.
- `SEED_VERSION` in [constants.js](src/utils/constants.js) is bumped whenever
  the bootstrap data changes. On startup the app compares it against the stored
  value and, if they differ, discards the old seeded content (keeping your
  theme and session) so browsers never keep stale demo data.
- **Settings → Data → Clear workspace data** removes every project, issue,
  comment and activity entry while keeping accounts.

> The default admin account exists for demonstration only. Real authentication,
> secure password storage and multi-device access need a backend (e.g. FastAPI
> or Node with PostgreSQL) — the `AuthContext` is the seam where that plugs in.

---

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari 17+). Drag and drop
falls back to the keyboard sensor, which is fully usable on its own.
