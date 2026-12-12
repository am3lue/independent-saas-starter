# MINZA — Cybersecurity Learning & Business Management Ecosystem

A cross-platform SaaS application combining ethical cybersecurity education with comprehensive business management tools.

## Overview

MINZA is a full-stack platform built with modern technologies:

- **Web**: React 18 + TypeScript + Vite + Tailwind CSS (PWA)
- **Mobile**: Capacitor (Android APK)
- **Desktop**: Tauri (Windows MSI)
- **Backend**: Vercel Serverless Functions (TypeScript)
- **Database**: Turso (libSQL)

## Features

### Cybersecurity Learning Platform
- 13 comprehensive modules (ethical hacking, networking, Linux, web security, cryptography, etc.)
- 65+ interactive lessons with hands-on exercises
- 13 quizzes with 130+ questions
- Progress tracking and certificates
- Simulated labs (terminal, HTTP requests, vulnerable applications)

### Business Management Suite
- **CRM**: Client management, assignments, activity tracking
- **Orders**: Products/services, cart, checkout, invoices, payments
- **API Keys**: Secure key generation, scopes, rate limiting, analytics
- **Messaging**: Real-time conversations, support tickets, notifications
- **Email**: Transactional emails, templates, delivery tracking
- **Team**: Employee management, roles, permissions, audit logs
- **Analytics**: Dashboards with charts (sales, orders, clients, API usage)

### Security & Compliance
- Role-based access control (6 roles, granular permissions)
- Argon2id password hashing, RS256 JWT tokens
- API key security (hashed storage, one-time display, rotation)
- Rate limiting, CSP, CORS, security headers
- Audit logging for all sensitive operations

## Quick Start

### Prerequisites
- Node.js 20+
- pnpm 9+
- Turso database account
- Vercel account (for deployment)

### Installation

```bash
# Clone repository
git clone https://github.com/your-org/minza.git
cd minza

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Run database migrations
pnpm run db:migrate

# Seed demo data
pnpm run db:seed

# Start development servers
pnpm run dev
```

### Environment Variables

See `.env.example` for all required variables:

```bash
# Database (Turso)
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-auth-token

# Auth
JWT_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...
JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\n...
SESSION_SECRET=your-32-char-secret

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@yourdomain.com

# Real-time (Pusher)
PUSHER_APP_ID=...
PUSHER_KEY=...
PUSHER_SECRET=...
PUSHER_CLUSTER=mt1

# Payments (Stripe)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Project Structure

```
minza/
├── apps/
│   ├── web/          # React + Vite + Tailwind (PWA)
│   ├── mobile/       # Capacitor (Android)
│   └── desktop/      # Tauri (Windows)
├── packages/
│   ├── ui/           # Shared React components & design system
│   ├── shared/       # Types, utilities, constants
│   ├── api-client/   # Typed API client (TanStack Query)
│   ├── auth/         # Auth context, hooks, utilities
│   ├── database/     # Drizzle ORM, migrations, seeds
│   ├── security/     # Crypto, validation, rate limiting
│   ├── config/       # Environment validation
│   └── ...
├── tools/
│   ├── db-migrate/
│   ├── db-seed/
│   └── build-scripts/
└── .github/workflows/
    ├── ci.yml
    ├── web-deploy.yml
    ├── android-build.yml
    └── windows-build.yml
```

## Development

```bash
# Start all dev servers
pnpm run dev

# Build all packages
pnpm run build

# Run tests
pnpm run test

# Run linting
pnpm run lint

# Type checking
pnpm run typecheck

# Database operations
pnpm run db:migrate    # Run migrations
pnpm run db:seed       # Seed demo data
pnpm run db:studio     # Open Drizzle Studio
```

## Building for Production

### Web (Vercel)
```bash
pnpm run build:web
# Deploy via Vercel CLI or GitHub Actions
```

### Android (APK)
```bash
# Requires Android SDK, Java 17, keystore
pnpm run build:web
pnpm run cap:sync
pnpm run cap:build:android
# Output: apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

### Windows (MSI)
```bash
# Requires Rust, Windows SDK, code signing cert
pnpm run build:web
pnpm run tauri:build
# Output: apps/desktop/src-tauri/target/release/bundle/msi/*.msi
```

## Deployment

### GitHub Actions Workflows

| Workflow | Trigger | Artifacts |
|----------|---------|-----------|
| CI | Push/PR to main/develop | Test results, coverage |
| Web Deploy | Push to main | Vercel deployment |
| Android Build | Push to main, tags v* | APK (GitHub Releases) |
| Windows Build | Push to main, tags v* | MSI (GitHub Releases) |

### Required Secrets

Configure in GitHub repository settings:

```
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
TURSO_DATABASE_URL
TURSO_AUTH_TOKEN
JWT_PRIVATE_KEY
JWT_PUBLIC_KEY
SESSION_SECRET
RESEND_API_KEY
PUSHER_APP_ID
PUSHER_KEY
PUSHER_SECRET
PUSHER_CLUSTER
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
STRIPE_PUBLISHABLE_KEY
ANDROID_KEYSTORE_PASSWORD
ANDROID_KEY_PASSWORD
TAURI_CERT_THUMBPRINT
TAURI_CERT_PASSWORD
TAURI_PRIVATE_KEY
TAURI_KEY_PASSWORD
SNYK_TOKEN (optional)
```

## Demo Accounts

After seeding, these accounts are available (password: `Demo123!`):

| Role | Email |
|------|-------|
| Super Admin | superadmin@minza.demo |
| Admin | admin1@minza.demo, admin2@minza.demo |
| Manager | manager1@minza.demo, manager2@minza.demo, manager3@minza.demo |
| Support | support1@minza.demo ... support5@minza.demo |
| Demo Client | client1@minza.demo ... client30@minza.demo |

All demo data is clearly marked and isolated.

## Documentation

- [Technical Specification](SPEC.md)
- [Development Status](DEVELOPMENT_STATUS.md)
- [Architecture Decisions](docs/adr/)
- [API Reference](https://api.minza.io/docs) (when deployed)

## Security

- All passwords hashed with Argon2id (memory=64MB, iterations=3, parallelism=4)
- JWT tokens: RS256, 15min access / 30day refresh with rotation
- API keys: Cryptographically secure, shown once, Argon2id hashed
- Rate limiting: Sliding window, per-tier limits
- CSP, HSTS, X-Frame-Options, and other security headers
- Input validation with Zod on all endpoints
- Audit logging for all sensitive operations

## License

Proprietary - All rights reserved.

## Support

For issues and feature requests, please use GitHub Issues.