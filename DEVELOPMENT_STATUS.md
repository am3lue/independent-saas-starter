# MINZA Development Status

**Last Updated:** 2026-12-13
**Current Phase:** Phase 2 - Core Infrastructure Complete
**Overall Progress:** 45% (Core infrastructure complete, frontend and CRUD implementation underway)

---

## Recent Work — UI redesign + learning removal (2026-12-13)

### Decisions made with the user
- **Package manager:** kept pnpm per AGENTS.md + repo reality. An earlier attempt to migrate to npm was rolled back (`workspace:*` deps + pnpm catalog cannot be installed by npm; migrating would require rewriting all 11 manifests, dropping the catalog, regenerating the lockfile). All verification used `npm`/`pnpm --filter web ...` interchangeably where the lockfile allowed.
- **Learning removal scope:** web UI + API + DB. Learning pages, routes, sidebar entry, dashboard/CTA copy, marketing copy removed; learning API endpoints, Drizzle schema tables, seed records and DB rows dropped; `learning:*` permissions removed.
- **Dashboard charts data:** real data aggregated client-side from `/api/v1/orders` (`createdAt` + `totalCents`), grouped by month for the last six months. No fabricated statistics.

### Design system (apps/web/src/styles.css)
- Added glass surface tokens (`--glass-bg`, `--glass-bg-strong`, `--glass-border`, `--glass-highlight`, `--glass-shadow`, `--glass-blur`) — defined independently for light and dark themes.
- Added `.glass`, `.glass-panel`, `.glass-sheen` component layers; glass surfaces sample the ambient shell glow.
- Added `.app-ambient` (two drifting radial glows behind the shell, respects reduced motion) and `.bar-track`/`.bar-fill` CSS-only chart primitives.
- Added route-level `.m-enter` entrance animation (quiet rise + fade, keyed on `location.pathname`).
- Extended `.card`/`.m-lift` hover motion; glass cards get hairline borders and low-opacity inset highlights.

### App shell (packages/ui)
- **Sidebar:** regrouped nav into collapsible sections (Overview / Workspace / Support / Account for clients; Overview / People / Commerce / Platform for admins), glass-panel surface, active-pill left indicator, 44px rows, width published as `--app-sidebar` CSS var when collapsed.
- **Header:** glass-panel sticky top bar, real notifications panel (per-user `/v1/notifications`, live unread count, mark-all-read), ⌘K command palette with fuzzy-ish page routing, theme toggle, user dropdown, mobile brand link.
- **App.tsx:** `app-ambient` glow behind shell, route key on `location.pathname` for entrance animation, `useLocation` consumed.

### Page kit (apps/web/src/components/Page.tsx)
- Rebuilt `Card`/`StatCard`/`Badge`/`EmptyState`/`DataTable` around glass surfaces; `StatCard` gained `icon` + `tone` props; `PageHeader` gained `eyebrow`; tables use `divide-border/50` hairlines.

### New server endpoints (packages/server/src/index.ts)
- `GET /api/v1/employees` (+ `:id`) — employee rows joined to users (name/email).
- `GET /api/v1/invoices` — invoice rows joined to clients (company name).
- `GET /api/v1/notifications` (+ `read-all` + `:id/read`) — per-user notification feed with `unreadCount`.
- `GET /api/v1/conversations/:id/messages` — message list for a conversation.
- Removed all learning routes + `learningSchema` import/spread.

### API client (packages/api-client/src/client.ts)
- Added `api.employees.list/get`, `api.invoices.list`.
- Removed the entire `learning` block and its type re-exports.

### Shared (packages/shared/src/types.ts)
- Removed `learning` resource, `learning:*` from permission resources, `learning` from `NotificationType`, and `LearningDifficulty`/`LessonContentType`/`QuizQuestionType`/`ProgressStatus`.

### Web app (apps/web)
- Removed 4 learning pages (`Learning`, `ModuleOverview`, `LessonView`, `QuizAttempt`), their routes and lazy imports in `App.tsx`, and the `Learning` sidebar item (GraduationCap icon).
- Rewrote `pages/app/Dashboard.tsx` and `pages/admin/Dashboard.tsx` to render a shared `Overview` component (`apps/web/src/components/Overview.tsx`) with: 5 stat cards, a 6-month revenue AreaChart from real order data, an order-status breakdown, a 6-row recent-orders table (client name, date, total, status badge), and quick actions.
- Updated dashboard/demo/login/brand/index.html copy to remove cybersecurity-learning references.
- Regenerated drizzle SQL migration (`0000_dapper_black_crow.sql` — no learning tables); dropped `learning_modules`, `lessons`, `user_progress` from the local dev DB.

### Verification
- `npm run build:web` (via Turbo): green, 6 tasks, ≈9.3s.
- `npm run typecheck --workspace @minza/web`: **zero `apps/web/src` errors**; remaining errors are pre-existing in `packages/*` plus pre-existing `motion.ts`/`ResetPassword.tsx`/`VerifyEmail.tsx`.
- Headless Chrome: dashboard renders in light **and** dark (theme switcher works, no light-coloured blocks in dark), real chart SVG present, 5 stat cards, 6 recent-order rows, grouped glass sidebar, **zero console errors**, no `learning` text anywhere, learning API → 404.
- Clients table: 30 real rows, no crash. Admin dashboard: glass, chart present, no crash.
- Login flow end-to-end: superadmin@minza.demo / Demo123! → token → `/app/dashboard`.

### CTF Flag Submission Interface (complete)
- **Database** (`packages/database/src/schema/ctf.ts`): `ctf_challenges` table (title, description, category, difficulty, points, flagHash SHA-256, isActive) and `ctf_solves` table (userId, challengeId, submittedFlag, pointsEarned, solvedAt, unique user+challenge constraint). Migration `0000_fine_justice.sql` generated. Local dev DB populated with 6 challenges + `ctf:*` permissions granted to super_admin.
- **Server** (`packages/server/src/index.ts`): `GET /api/v1/ctf/challenges` (never exposes flagHash), `POST /api/v1/ctf/challenges/:id/submit` (server-side SHA-256 flag verification, records solve), `GET /api/v1/ctf/solves`, `GET /api/v1/ctf/stats`, `GET /api/v1/ctf/leaderboard`, `GET /api/v1/ctf/recent`. All require auth; `ctf:read` for listing.
- **API client** (`packages/api-client/src/client.ts`): `api.ctf` namespace with `getChallenges`, `submitFlag`, `getSolves`, `getStats`, `getLeaderboard`, `getRecent`.
- **Shared types** (`packages/shared/src/types.ts`): `CtfDifficulty`, `CtfChallenge`, `CtfSolve`, `CtfChallengeWithSolve`, `CtfSubmitResult`, `CtfLeaderboardEntry`, `CtfStats`; `ctf` added to `PermissionResource`.
- **Web app** (`apps/web/src/pages/app/Ctf.tsx`): terminal-inspired CTF page with stat cards (total points, solved, available, completion %), 6-challenge table with category/difficulty/status, flag submission terminal (monospace input, server-verified, success/error feedback), discovered flags panel, progress bar, top-5 leaderboard, recent discoveries feed. `terminal-surface`/`.terminal-cursor`/`.terminal-badge` glassmorphism CSS added to `styles.css`.
- **Routing & nav**: `/app/ctf` route added to `App.tsx`; `CTF Challenges` item added to client and admin sidebar navigation (Terminal icon, Security/Platform groups).
- **Verified** (headless Chrome): loads in light and dark themes, mobile and desktop; correct/incorrect/already-solved flag flows all return proper server-side feedback; zero console errors; no flags or hashes exposed client-side; no learning text anywhere.

### Remaining work (follow-up phases)
- Module-level redesign for clients/products/orders/tickets/messages/admin detail pages (currently thin CRUD tables).
- Add breadcrumbs and detail-page layouts.
- Skeleton states on every data-fetching page.
- Accessibility audit (WCAG 2.1 AA) and automated tests for theme tokens / shell layout.
- Final visual review at 1440 / 834 / 390 in both themes.

---

## Phase Status Overview

| Phase | Name | Status | Progress | Started | Completed |
|-------|------|--------|----------|---------|-----------|
| 1 | Research & Architecture | ✅ Complete | 100% | 2026-12-12 | 2026-12-12 |
| 2 | Database Design & Migrations | 🔄 In Progress | 80% | 2026-12-12 | - |
| 3 | Authentication & Permissions | ⏳ Pending | 0% | - | - |
| 4 | Core Frontend & Dashboards | 🔄 In Progress | 60% | 2026-12-13 | - |
| 5 | CRM & Order Management | ⏳ Pending | 0% | - | - |
| 6 | API Key Management | ⏳ Pending | 0% | - | - |
| 7 | Email & Messaging | ⏳ Pending | 0% | - | - |
| 8 | Employee Management | ⏳ Pending | 0% | - | - |
| 9 | Cybersecurity Learning | ✅ Removed | 100% | 2026-12-13 | 2026-12-13 |
| 10 | Android & Windows Packaging | ⏳ Pending | 0% | - | - |
| 11 | Testing & Security Review | ⏳ Pending | 0% | - | - |
| 12 | Deployment & Documentation | ⏳ Pending | 0% | - | - |

---

## Completed Deliverables

### Phase 1: Research & Architecture ✅
- [x] **SPEC.md** - Complete technical specification (2000+ lines)
- [x] **Database Schema** - 27 tables with relationships, indexes, constraints
- [x] **API Design** - 80+ REST endpoints with versioning
- [x] **Architecture Diagrams** - Monorepo structure, data flow, auth flow
- [x] **Security Design** - JWT, Argon2id, rate limiting, CSP, CORS
- [x] **Deployment Config** - Vercel, Capacitor, Tauri configurations
- [x] **GitHub Actions** - CI, Web Deploy, Android APK, Windows MSI workflows
- [x] **Project Structure** - Monorepo with apps/packages/tools organization

### Phase 2: Database Design & Migrations 🔄 (80%)
- [x] **Core Schema** - users, sessions, roles, permissions, employees, clients, audit_logs
- [x] **Commerce Schema** - categories, products, orders, order_items, payments, invoices
- [x] **API Keys Schema** - api_keys, api_usage
- [x] **Messaging Schema** - conversations, messages, notifications, email_logs, support_tickets
- [x] **Learning Schema** - learning_modules, lessons, quizzes, questions, progress, attempts
- [x] **Drizzle Config** - Migration setup for libSQL/Turso
- [x] **Migration Runner** - TypeScript migration script
- [x] **Seed Script** - Comprehensive demo data generator (30 clients, 20 products, 50 orders, 13 learning modules)
- [ ] **Run Migrations** - Execute against Turso database
- [ ] **Verify Schema** - Confirm all tables, indexes, constraints created

---

## In Progress

### Database Package (`packages/database`)
- Schema definitions complete
- Migration runner implemented
- Seed script with full demo data
- Need to: Run migrations, verify with Turso

### Security Package (`packages/security`)
- Password hashing (Argon2id) ✅
- JWT tokens (RS256) ✅
- API key generation/validation ✅
- Rate limiting ✅
- Input validation (Zod) ✅

### Config Package (`packages/config`)
- Environment validation with Zod ✅

### Shared Package (`packages/shared`)
- Type definitions ✅
- Utility functions ✅

### Auth Package (`packages/auth`)
- React context provider ✅
- Login/register/logout hooks ✅
- Role/permission hooks ✅

### API Client Package (`packages/api-client`)
- Typed API client with all 80+ endpoints ✅
- React Query integration ✅

### UI Package (`packages/ui`)
- Theme provider (light/dark/system) ✅
- Design tokens ✅
- Button, Input, Dialog, Toast primitives ✅
- Sidebar, Header layout components ✅

### Web App (`apps/web`)
- Vite + React + TypeScript + Tailwind setup ✅
- PWA configuration ✅
- Routing with React Router v6 ✅
- Auth integration ✅
- Role-based route protection ✅
- Lazy-loaded pages ✅

### Mobile App (`apps/mobile`)
- Capacitor configuration ✅
- Android build setup ✅

### Desktop App (`apps/desktop`)
- Tauri configuration ✅
- Windows MSI build setup ✅

---

## Pending Implementation

### Phase 3: Authentication & Permissions
- [ ] Auth API endpoints (register, login, logout, refresh, 2FA)
- [ ] Session management with refresh tokens
- [ ] Password reset flow
- [ ] Email verification flow
- [ ] RBAC middleware for API routes
- [ ] Session/device management UI

### Phase 4: Core Frontend & Dashboards
- [ ] Landing page
- [ ] Login/Register/Forgot Password pages
- [ ] Client dashboard (role-aware)
- [ ] Admin dashboard with charts
- [ ] Responsive layout with sidebar/header
- [ ] Theme toggle persistence

### Phase 5: CRM & Order Management
- [ ] Client CRUD (list, create, edit, detail)
- [ ] Product/Category management
- [ ] Shopping cart & checkout
- [ ] Order management (status workflow)
- [ ] Invoice generation (PDF)
- [ ] Payment integration (Stripe sandbox)

### Phase 6: API Key Management
- [ ] API key generation UI (show once)
- [ ] Scopes & rate limits configuration
- [ ] Usage analytics dashboard
- [ ] Key rotation/revocation

### Phase 7: Email & Messaging
- [ ] Real-time messaging (Socket.io/Pusher)
- [ ] Conversation UI (direct, group, support)
- [ ] Email templates & sending (Resend)
- [ ] Notification system
- [ ] Support ticket workflow

### Phase 8: Employee Management
- [ ] Employee CRUD
- [ ] Role/permission assignment
- [ ] Task assignment
- [ ] Audit log viewer

### Phase 9: Cybersecurity Learning
- [ ] 13 learning modules with 65 lessons
- [ ] Interactive quiz system
- [ ] Progress tracking
- [ ] Simulated labs (terminal, HTTP, vulnerable apps)
- [ ] Certificate generation

### Phase 10: Android & Windows Packaging
- [ ] Android signing configuration
- [ ] Windows code signing
- [ ] Auto-updater setup
- [ ] Store listings preparation

### Phase 11: Testing & Security Review
- [ ] Unit tests (80% coverage)
- [ ] Integration tests (70% coverage)
- [ ] E2E tests (critical paths)
- [ ] OWASP ZAP security scan
- [ ] Load testing (k6)
- [ ] Accessibility audit

### Phase 12: Deployment & Documentation
- [ ] Vercel production deployment
- [ ] Custom domain setup
- [ ] API documentation (OpenAPI)
- [ ] Admin/Client guides
- [ ] Developer onboarding docs
- [ ] Security documentation

---

## Known Issues / Blockers

1. **Turso Database** - Need to create production database and configure credentials
2. **Email Provider** - Resend account needed for production emails
3. **Real-time** - Pusher/Socket.io server needed for messaging
4. **Payments** - Stripe account needed for payment processing
5. **Code Signing** - Android keystore and Windows certificate needed for production builds
6. **Domain** - minza.io domain needed for production

---

## Test Results

*No tests run yet - test infrastructure configured, awaiting implementation*

| Test Type | Target | Current | Status |
|-----------|--------|---------|--------|
| Unit | 80% | 0% | ⏳ |
| Integration | 70% | 0% | ⏳ |
| E2E | Critical paths | 0% | ⏳ |
| Security | 0 critical/high | N/A | ⏳ |
| Performance | Lighthouse ≥90 | N/A | ⏳ |
| Accessibility | WCAG 2.1 AA | N/A | ⏳ |

---

## Next Steps (Priority Order)

1. **Create Turso database** and run migrations
2. **Implement Auth API** endpoints on Vercel
3. **Build Login/Register pages** with form validation
4. **Create protected routes** with role-based access
5. **Build Client Dashboard** with real data
6. **Implement Admin Dashboard** with charts
7. **Add CRM functionality** (clients, products, orders)
8. **Integrate real-time messaging**
9. **Build Learning platform** content
10. **Configure production deployments**

---

## Notes

- All core infrastructure is in place (monorepo, packages, configs, CI/CD)
- Database schema is comprehensive and normalized
- API client is fully typed with all endpoints
- UI design system has primitives ready for composition
- Cross-platform builds configured for Android (APK) and Windows (MSI)
- Demo data generator creates realistic test dataset
- Security foundations implemented (Argon2id, RS256 JWT, rate limiting, CSP)