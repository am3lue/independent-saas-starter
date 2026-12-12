# Architecture

## Applications

- `apps/web`: React web/PWA frontend.
- `apps/android`: Capacitor Android wrapper (generated/synced from the shared web app).
- `apps/desktop`: Tauri desktop shell.

## Backend

- `api/`: Vercel serverless function entry points.
- `packages/server`: server-only services, database access and business logic.
- `packages/shared`: types and validation safe to share between client and server.

## Data

Turso/libSQL stores relational application records. Object storage should hold uploaded files, product images and message attachments. Store only object keys and metadata in Turso.

## Trust boundaries

The browser, APK and MSI are untrusted clients. They must call server APIs. Never ship Turso credentials, email credentials, payment secrets, signing keys or privileged API keys in client applications.

## Suggested module boundaries

- Identity and access
- CRM
- Catalog and inventory
- Orders and payments
- API key management
- Messaging and notifications
- Email delivery
- Employee/team management
- CyberLab content and isolated lab orchestration
- Reporting and audit

## Vercel constraints

Vercel functions are request/response compute, not permanent websocket servers or background workers. Use a managed realtime service or polling for messaging, and a managed queue/worker for long-running tasks if needed.
