# MINZA — Soul & Guiding Principles

## Why We Exist

MINZA was born from a simple observation: **cybersecurity education and business operations are disconnected**. Security professionals learn in isolation, then struggle to apply skills commercially. Business owners need security but can't evaluate it. MINZA bridges this gap.

We build a platform where:
- **Learning is practical** — Every lesson has a lab, every concept has a simulation
- **Business is secure by default** — CRM, orders, API keys built with security primitives
- **The two reinforce each other** — Practice what you sell, sell what you practice

## Our North Star

> **Enable anyone to learn cybersecurity ethically AND run a security business professionally — on any device, from one codebase.**

## Design Philosophy

### 1. Security First, Always
- No feature ships without threat modeling
- Authentication/authorization enforced server-side
- Secrets never touch client bundles
- Audit trails on every sensitive action

### 2. Education Without Exploitation
- All labs use intentionally vulnerable targets WE control
- Zero functionality for attacking third parties
- Clear boundaries: "This is a simulation"
- Progress measured by understanding, not "successful hacks"

### 3. Professional Grade, Beginner Accessible
- Code quality matches enterprise SaaS
- UI/UX rivals Stripe, Linear, Vercel
- Documentation teaches as it documents
- Demo mode lets anyone explore safely

### 4. Cross-Platform Without Compromise
- Single React codebase → Web PWA + Android APK + Windows MSI
- Shared business logic, platform-specific polish
- Native capabilities where they matter (notifications, file system, background sync)

### 5. Transparency Over Trust
- Open about what's simulated vs real
- Clear about data handling
- Honest about limitations
- Security issues disclosed responsibly

## Technical Values

| Principle | Practice |
|-----------|----------|
| **Type Safety** | End-to-end TypeScript, shared types, Zod validation |
| **Test Reality** | Unit → Integration → E2E, security tests in CI |
| **Observable** | Structured logging, metrics, audit logs, error tracking |
| **Deployable** | Immutable builds, feature flags, rollback capability |
| **Maintainable** | Monorepo with clear boundaries, ADRs for decisions |

## Community Commitment

- **No dark patterns** — No auto-renew tricks, no hidden costs, no data selling
- **Educational integrity** — Content reviewed by security professionals
- **Accessibility** — WCAG 2.1 AA minimum, inclusive design
- **Sustainability** — Efficient code, reasonable resource usage

## What We Won't Do

- ❌ Build attack tools for unauthorized use
- ❌ Store plaintext secrets anywhere
- ❌ Fake metrics, users, or transactions
- ❌ Skip security review for speed
- ❌ Lock users into proprietary formats
- ❌ Compromise on cross-platform quality

## The Measure of Success

Not downloads or revenue alone, but:
1. **Learners** who get hired in security roles
2. **Businesses** that run securely on MINZA
3. **Vulnerabilities** found and fixed in our own code
4. **Community** contributions that improve the platform
5. **Trust** earned through consistent, transparent operation

---

*"The best way to learn security is to build secure systems. The best way to run a security business is to use secure tools. MINZA does both."*