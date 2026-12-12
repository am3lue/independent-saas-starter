# Security baseline

This file is a minimum engineering checklist, not a security certification.

## Secrets

- Keep secrets in Vercel environment variables or GitHub Actions secrets.
- Never commit `.env`.
- Never expose privileged secrets through `VITE_*`.
- Rotate credentials immediately if exposed.

## Authentication and authorization

- Use a maintained authentication solution or carefully reviewed implementation.
- Hash passwords with Argon2id or a suitable modern password hashing algorithm.
- Use secure, HttpOnly, SameSite cookies for browser sessions where applicable.
- Enforce role and resource ownership checks on every protected server operation.
- Rate-limit registration, login, password reset and API key endpoints.
- Require email verification and provide safe account recovery.

## API keys

- Generate with a cryptographically secure random generator.
- Display the secret only once.
- Store a strong hash or keyed digest, never the plaintext secret.
- Support scopes, expiry, revocation and quotas.
- Never log secrets.

## Business integrity

- Verify payments server-side using provider-signed webhooks.
- Make order and payment operations idempotent.
- Derive revenue from verified payment records, accounting for refunds.
- Keep immutable audit events for sensitive administrative actions.

## Uploads and messaging

- Validate file type, size and content.
- Store files in private object storage.
- Authorize every download.
- Prevent HTML/script execution from uploaded content.
- Apply abuse controls to messaging and email.

## CyberLab

- Run vulnerable targets in isolated containers or dedicated lab infrastructure.
- Do not expose vulnerable lab services to the public internet.
- Apply strict CPU, memory, time and network egress limits.
- Do not permit scanning or exploitation of arbitrary third-party targets.

## Release

- Run dependency and secret scanning.
- Review authorization tests.
- Keep staging and production databases separate.
- Document incident response and backup/restore procedures.
