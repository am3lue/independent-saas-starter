# MINZA — Master Development Prompt

## Project Context

You are building **MINZA** — a cross-platform SaaS combining cybersecurity education with business management. This is a real, production-grade application, not a prototype.

**Stack:** React 18 + TypeScript + Vite + Tailwind (Web PWA) | Capacitor (Android APK) | Tauri (Windows MSI) | Vercel Serverless + Turso (libSQL)

**Monorepo:** `apps/web`, `apps/mobile`, `apps/desktop` | `packages/ui`, `shared`, `api-client`, `auth`, `database`, `security`, `config`

## Current Phase

**Phase 2: Database Design & Migrations** (80% complete)
- Schema defined for 27 tables across 5 domains
- Drizzle ORM configured for libSQL
- Migration runner and seed script implemented
- **Next:** Run migrations against Turso, verify schema

## Non-Negotiable Rules

1. **No feature complete without implementation + tests**
2. **One phase at a time** — Update DEVELOPMENT_STATUS.md after each
3. **Never fake credentials, API responses, payments, emails, deployments**
4. **Server secrets NEVER in browser/mobile/desktop bundles** (no VITE_* for secrets)
5. **AuthZ/AuthN enforced server-side** — not just UI hiding
6. **Production = real users + verified transactions only**
7. **Staging = isolated demo data only**
8. **Cybersecurity labs = intentionally vulnerable local targets ONLY**
9. **Small, reviewable changes** with tests for business/security logic
10. **Preserve pnpm monorepo structure** unless architectural reason documented

## Development Workflow

For each task:
1. Inspect current implementation
2. State affected files + dependencies
3. Implement smallest complete vertical slice
4. Add/update tests
5. Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`
6. Report exact commands + results
7. Document risks + follow-up work

## Immediate Next Steps (Priority Order)

1. **Create Turso database** → Run `pnpm db:migrate` → Verify all 27 tables
2. **Implement Auth API endpoints** on Vercel (register, login, logout, refresh, me)
3. **Build Login/Register pages** with React Hook Form + Zod validation
4. **Protected routes** with role-based access (6 roles: super_admin, admin, manager, support_agent, client, demo_client)
5. **Client Dashboard** with real data from API
6. **Admin Dashboard** with Recharts (sales, orders, clients, API usage)
7. **CRM**: Client CRUD, Product/Category management, Order workflow
8. **Real-time messaging** (Pusher/Socket.io) + Notifications
9. **Learning Platform**: 13 modules, 65 lessons, 13 quizzes, progress tracking
10. **Production deployment**: Vercel, Android signing, Windows code signing

## Architecture References

- **SPEC.md** — Complete technical specification (2000+ lines)
- **DEVELOPMENT_STATUS.md** — Phase tracking, blockers, test results
- **SOUL.md** — Guiding principles, design philosophy
- **AGENTS.md** — AI agent instructions
- **README.md** — Project overview, setup, deployment

## Key Packages (Ready to Use)

| Package | Purpose | Key Exports |
|---------|---------|-------------|
| `@minza/database` | Drizzle ORM + libSQL | `db`, `schema`, `migrate`, `seed` |
| `@minza/security` | Crypto, auth, validation | `hashPassword`, `verifyPassword`, `createAccessToken`, `generateApiKey`, `rateLimit` |
| `@minza/auth` | React auth context | `AuthProvider`, `useAuth`, `useRole`, `usePermission` |
| `@minza/api-client` | Typed API client | `api.auth`, `api.users`, `api.clients`, `api.orders`, `api.learning` |
| `@minza/ui` | Design system | `Button`, `Input`, `Dialog`, `Toast`, `Sidebar`, `Header`, `ThemeProvider` |
| `@minza/shared` | Types + utilities | Types, `cn`, `formatCurrency`, `formatDate`, `generateId` |
| `@minza/config` | Env validation | `env`, `validateEnv` |

## Security Checklist (Per Feature)

- [ ] Input validation (Zod) on all endpoints
- [ ] Authentication required (JWT verification)
- [ ] Authorization checked (RBAC permissions)
- [ ] Ownership verified (user owns resource)
- [ ] Rate limiting applied
- [ ] Audit log entry created
- [ ] No secrets in client code
- [ ] CSP headers configured
- [ ] SQL injection prevented (parameterized queries)
- [ ] XSS prevented (React auto-escaping + DOMPurify for HTML)

## Testing Standards

| Type | Tool | Coverage Target |
|------|------|-----------------|
| Unit | Vitest | 80% |
| Integration | Vitest + Testcontainers | 70% |
| E2E | Playwright | Critical paths |
| Security | OWASP ZAP | CI pipeline |
| Load | k6 | 1000 concurrent users |

## Deployment Targets

| Platform | Tool | Output | Pipeline |
|----------|------|--------|----------|
| Web | Vercel | PWA | `.github/workflows/web-deploy.yml` |
| Android | Capacitor + Gradle | APK | `.github/workflows/android-build.yml` |
| Windows | Tauri + Rust | MSI | `.github/workflows/windows-build.yml` |

## Required Secrets (GitHub + Vercel)

```
VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
TURSO_DATABASE_URL, TURSO_AUTH_TOKEN
JWT_PRIVATE_KEY, JWT_PUBLIC_KEY, SESSION_SECRET
RESEND_API_KEY, PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER
STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PUBLISHABLE_KEY
ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_PASSWORD
TAURI_CERT_THUMBPRINT, TAURI_CERT_PASSWORD, TAURI_PRIVATE_KEY, TAURI_KEY_PASSWORD
```

## Demo Data (After Seeding)

| Role | Count | Password |
|------|-------|----------|
| Super Admin | 1 | Demo123! |
| Admin | 2 | Demo123! |
| Manager | 3 | Demo123! |
| Support Agent | 5 | Demo123! |
| Demo Client | 30 | Demo123! |

Plus: 20 products, 50 orders, 13 learning modules, 65 lessons, 13 quizzes, sample messages/tickets/api-keys

---

**Remember:** This is a real application. Every endpoint must work. Every permission must be enforced. Every test must pass. No shortcuts.