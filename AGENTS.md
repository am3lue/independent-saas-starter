# Instructions for AI coding agents

You are working in an existing monorepo. Read `README.md`, `ARCHITECTURE.md`, `SECURITY.md` and `DEVELOPMENT_STATUS.md` before changing code.

## Non-negotiable rules

1. Do not claim a feature is complete unless it is implemented and tested.
2. Implement one roadmap phase at a time. Update `DEVELOPMENT_STATUS.md` after each phase.
3. Never invent credentials, API responses, payment confirmations, email delivery results or deployment success.
4. Never put server secrets in browser code, `VITE_*` variables, mobile bundles or desktop bundles.
5. Enforce authentication, authorization, ownership checks and validation on the server.
6. Production must contain genuine users and verified business transactions only. Never seed fake customers or sales into production.
7. Use isolated staging data for demos and tests.
8. Cybersecurity exercises must run only against intentionally vulnerable local/isolated targets or explicitly authorized systems.
9. Prefer small, reviewable changes and add tests for business logic and security-sensitive code.
10. Preserve the existing package manager and project structure unless a documented architectural reason requires a change.

## Development workflow

For each task:
- Inspect the current implementation.
- State the files and dependencies affected.
- Implement the smallest complete vertical slice.
- Add or update tests.
- Run lint, typecheck, tests and build.
- Report exact commands and results.
- Document remaining risks and follow-up work.

Do not build decorative UI controls that do nothing. If a feature is not implemented, label it as planned or unavailable.
