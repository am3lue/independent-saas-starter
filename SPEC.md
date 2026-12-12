# MINZA — Technical Specification

**Version:** 1.0
**Status:** Phase 1 — Research & Architecture
**Date:** 2026-12-12

---

## 1. Project Overview

**MINZA** is a cross-platform SaaS ecosystem combining:
- **Cybersecurity Learning Platform** (LMS with labs, simulations, progress tracking)
- **Business Management Suite** (CRM, orders, products, invoices, API keys, messaging, email, analytics)
- **Multi-tenant RBAC System** (6 roles, granular permissions)

**Platforms:**
| Platform | Technology | Distribution |
|----------|------------|--------------|
| Web | React + TypeScript + Vite + Tailwind | Vercel (PWA) |
| Android | Capacitor + Shared React | GitHub Actions → APK |
| Windows | Tauri + Shared React | GitHub Actions → MSI |

**Backend:** Vercel Serverless Functions (TypeScript) + Turso (libSQL)

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        MONOREPO STRUCTURE                       │
├─────────────────────────────────────────────────────────────────┤
│  apps/                                                           │
│  ├── web/              # Vite + React + Tailwind (PWA)          │
│  ├── mobile/           # Capacitor wrapper (Android)            │
│  └── desktop/          # Tauri wrapper (Windows)                │
│                                                                  │
│  packages/                                                       │
│  ├── ui/               # Shared React components, design system │
│  ├── shared/           # Types, utilities, constants             │
│  ├── api-client/       # Typed API client (TanStack Query)      │
│  ├── auth/             # Auth utilities, token management       │
│  ├── database/         # Turso client, migrations, seeders      │
│  ├── email/            # Email templates, provider abstraction   │
│  ├── messaging/        # Real-time messaging (Socket.io/Pusher) │
│  ├── learning/         # LMS engine, progress tracking           │
│  ├── security/         # Crypto, validation, rate limiting      │
│  └── config/           # Shared config (env, feature flags)    │
│                                                                  │
│  tools/                                                            │
│  ├── db-migrate/       # Migration runner                       │
│  ├── db-seed/          # Demo data generator                    │
│  └── build-scripts/    # Platform-specific build helpers       │
│                                                                  │
│  .github/workflows/    # CI/CD pipelines                        │
│  ├── ci.yml            # Lint, typecheck, test                  │
│  ├── web-deploy.yml    # Vercel deploy                          │
│  ├── android-build.yml # APK build                              │
│  └── windows-build.yml # MSI build                              │
└─────────────────────────────────────────────────────────────────┘
```

### 2.1 Data Flow

```
┌──────────┐     HTTPS      ┌──────────────┐     libSQL      ┌─────────┐
│  Client  │ ◄────────────► │ Vercel Edge  │ ◄─────────────► │  Turso  │
│ (Web/Android/    REST API  │  Functions   │   (HTTP/WebSocket) │         │
│  Desktop)    │              │  (TypeScript)│                 │  (libSQL)│
└──────────┘              └──────────────┘                 └─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │  External Svcs   │
                        │  - Email (Resend/│
                        │    SendGrid)     │
                        │  - Realtime      │
                        │    (Pusher/      │
                        │    Socket.io)    │
                        │  - Payments      │
                        │    (Stripe/PayPal)│
                        └──────────────────┘
```

### 2.2 Authentication Flow

```
┌─────────┐     1. Credentials     ┌─────────┐     2. Verify      ┌─────────┐
│ Client  │ ─────────────────────► │ Backend │ ─────────────────► │ Turso   │
│         │                        │         │   (bcrypt/argon2)  │         │
└─────────┘                        └─────────┘                    └─────────┘
      │                               │
      │ 3. JWT (access + refresh)     │
      ◄───────────────────────────────┘
      │
      │ 4. Subsequent requests: Authorization: Bearer <access>
      ▼
┌─────────┐     5. Validate JWT     ┌─────────┐
│ Backend │ ◄────────────────────── │ Client  │
│ (Edge)  │   (jose library)        │         │
└─────────┘                         └─────────┘
```

---

## 3. Database Schema (libSQL/Turso)

### 3.1 Core Tables

```sql
-- Users & Authentication
CREATE TABLE users (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    email TEXT UNIQUE NOT NULL,
    email_verified INTEGER DEFAULT 0,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    avatar_url TEXT,
    phone TEXT,
    timezone TEXT DEFAULT 'UTC',
    locale TEXT DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending', 'deleted')),
    two_factor_enabled INTEGER DEFAULT 0,
    two_factor_secret TEXT,
    backup_codes TEXT, -- JSON array
    last_login_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

CREATE TABLE sessions (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT UNIQUE NOT NULL,
    refresh_token_hash TEXT UNIQUE,
    device_info TEXT, -- JSON: { browser, os, device, ip }
    ip_address TEXT,
    user_agent TEXT,
    expires_at DATETIME NOT NULL,
    refresh_expires_at DATETIME,
    revoked_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- Roles & Permissions
CREATE TABLE roles (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    description TEXT,
    is_system INTEGER DEFAULT 1, -- 1 = built-in, 0 = custom
    priority INTEGER DEFAULT 0, -- Higher = more permissions
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    name TEXT UNIQUE NOT NULL, -- e.g., "clients:read", "orders:write"
    resource TEXT NOT NULL, -- "clients", "orders", "products", etc.
    action TEXT NOT NULL, -- "create", "read", "update", "delete", "manage"
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by TEXT REFERENCES users(id),
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    PRIMARY KEY (user_id, role_id)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);

-- Employees (internal staff)
CREATE TABLE employees (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    employee_id TEXT UNIQUE NOT NULL, -- Human-readable: EMP-001
    department TEXT,
    position TEXT,
    manager_id TEXT REFERENCES employees(id),
    hire_date DATE,
    termination_date DATE,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
    notes TEXT, -- Internal admin notes
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employees_manager_id ON employees(manager_id);
CREATE INDEX idx_employees_status ON employees(status);

-- Clients (customers)
CREATE TABLE clients (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    client_id TEXT UNIQUE NOT NULL, -- Human-readable: CLI-001
    company_name TEXT,
    tax_id TEXT,
    billing_address TEXT, -- JSON
    shipping_address TEXT, -- JSON
    assigned_manager_id TEXT REFERENCES employees(id),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending', 'archived')),
    source TEXT, -- How they found us
    tags TEXT, -- JSON array
    internal_notes TEXT, -- Admin-only notes
    is_demo INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_clients_assigned_manager ON clients(assigned_manager_id);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_clients_is_demo ON clients(is_demo);

-- Audit Logs
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    actor_id TEXT REFERENCES users(id),
    actor_type TEXT CHECK (actor_type IN ('user', 'system', 'api')),
    action TEXT NOT NULL, -- e.g., "client.created", "order.approved"
    resource_type TEXT NOT NULL, -- "client", "order", "product", etc.
    resource_id TEXT,
    old_values TEXT, -- JSON
    new_values TEXT, -- JSON
    ip_address TEXT,
    user_agent TEXT,
    metadata TEXT, -- JSON
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

### 3.2 Products & Orders

```sql
-- Categories
CREATE TABLE categories (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    parent_id TEXT REFERENCES categories(id),
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products & Services
CREATE TABLE products (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    type TEXT NOT NULL CHECK (type IN ('product', 'service', 'digital', 'subscription')),
    category_id TEXT REFERENCES categories(id),
    price_cents INTEGER NOT NULL DEFAULT 0, -- Stored in cents
    compare_at_price_cents INTEGER,
    cost_cents INTEGER,
    currency TEXT DEFAULT 'USD',
    tax_rate REAL DEFAULT 0,
    inventory_tracked INTEGER DEFAULT 1,
    inventory_quantity INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 10,
    weight_grams INTEGER,
    dimensions TEXT, -- JSON: { length, width, height }
    images TEXT, -- JSON array of URLs
    metadata TEXT, -- JSON for custom fields
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived', 'discontinued')),
    is_featured INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_type ON products(type);

-- Orders
CREATE TABLE orders (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    order_number TEXT UNIQUE NOT NULL, -- Human-readable: ORD-2026-001
    client_id TEXT NOT NULL REFERENCES clients(id),
    assigned_employee_id TEXT REFERENCES employees(id),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'awaiting_payment', 'paid', 'processing', 
        'approved', 'completed', 'cancelled', 'refunded', 'partially_refunded'
    )),
    subtotal_cents INTEGER NOT NULL DEFAULT 0,
    tax_cents INTEGER NOT NULL DEFAULT 0,
    shipping_cents INTEGER NOT NULL DEFAULT 0,
    discount_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL DEFAULT 0,
    currency TEXT DEFAULT 'USD',
    billing_address TEXT, -- JSON snapshot
    shipping_address TEXT, -- JSON snapshot
    notes TEXT, -- Customer notes
    internal_notes TEXT, -- Admin notes
    paid_at DATETIME,
    shipped_at DATETIME,
    delivered_at DATETIME,
    cancelled_at DATETIME,
    refunded_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_client_id ON orders(client_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_assigned_employee ON orders(assigned_employee_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Order Items
CREATE TABLE order_items (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES products(id),
    product_name TEXT NOT NULL, -- Snapshot
    product_sku TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price_cents INTEGER NOT NULL,
    tax_rate REAL DEFAULT 0,
    tax_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL,
    metadata TEXT, -- JSON for custom options
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- Payments
CREATE TABLE payments (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_method TEXT NOT NULL, -- stripe, paypal, bank_transfer, manual
    payment_provider_id TEXT, -- External transaction ID
    amount_cents INTEGER NOT NULL,
    currency TEXT DEFAULT 'USD',
    status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'succeeded', 'failed', 'refunded', 'partially_refunded')),
    payment_data TEXT, -- JSON: provider response
    refunded_amount_cents INTEGER DEFAULT 0,
    processed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);

-- Invoices
CREATE TABLE invoices (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    invoice_number TEXT UNIQUE NOT NULL, -- INV-2026-001
    order_id TEXT UNIQUE REFERENCES orders(id),
    client_id TEXT NOT NULL REFERENCES clients(id),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled', 'refunded')),
    subtotal_cents INTEGER NOT NULL,
    tax_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    currency TEXT DEFAULT 'USD',
    due_date DATE,
    paid_at DATETIME,
    sent_at DATETIME,
    pdf_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
```

### 3.3 API Keys & Usage

```sql
-- API Keys
CREATE TABLE api_keys (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_prefix TEXT NOT NULL, -- First 8 chars for identification: "minza_live_"
    key_hash TEXT UNIQUE NOT NULL, -- Argon2id hash of full key
    scopes TEXT NOT NULL, -- JSON array: ["read:clients", "write:orders"]
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_day INTEGER DEFAULT 10000,
    expires_at DATETIME,
    last_used_at DATETIME,
    last_used_ip TEXT,
    revoked_at DATETIME,
    revoked_reason TEXT,
    created_by TEXT REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_api_keys_client_id ON api_keys(client_id);
CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_revoked_at ON api_keys(revoked_at);

-- API Usage Logs
CREATE TABLE api_usage (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    api_key_id TEXT NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    status_code INTEGER,
    response_time_ms INTEGER,
    request_size_bytes INTEGER,
    response_size_bytes INTEGER,
    ip_address TEXT,
    user_agent TEXT,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_api_usage_api_key_id ON api_usage(api_key_id);
CREATE INDEX idx_api_usage_created_at ON api_usage(created_at);
CREATE INDEX idx_api_usage_endpoint ON api_usage(endpoint);
```

### 3.4 Messaging & Email

```sql
-- Conversations
CREATE TABLE conversations (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    type TEXT NOT NULL CHECK (type IN ('direct', 'group', 'support', 'announcement')),
    subject TEXT,
    created_by TEXT REFERENCES users(id),
    is_archived INTEGER DEFAULT 0,
    metadata TEXT, -- JSON
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Conversation Participants
CREATE TABLE conversation_participants (
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    left_at DATETIME,
    last_read_at DATETIME,
    is_muted INTEGER DEFAULT 0,
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX idx_conversation_participants_user_id ON conversation_participants(user_id);

-- Messages
CREATE TABLE messages (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id TEXT NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    content_type TEXT DEFAULT 'text' CHECK (content_type IN ('text', 'html', 'markdown', 'system')),
    reply_to_id TEXT REFERENCES messages(id),
    metadata TEXT, -- JSON: attachments, etc.
    edited_at DATETIME,
    deleted_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- Message Read Receipts
CREATE TABLE message_reads (
    message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (message_id, user_id)
);

-- Notifications
CREATE TABLE notifications (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- "message", "order", "ticket", "system", "security"
    title TEXT NOT NULL,
    body TEXT,
    action_url TEXT,
    action_label TEXT,
    is_read INTEGER DEFAULT 0,
    read_at DATETIME,
    metadata TEXT, -- JSON
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- Email Logs
CREATE TABLE email_logs (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    to_email TEXT NOT NULL,
    to_name TEXT,
    from_email TEXT NOT NULL,
    from_name TEXT,
    subject TEXT NOT NULL,
    template_name TEXT,
    template_data TEXT, -- JSON
    status TEXT NOT NULL CHECK (status IN ('queued', 'sent', 'delivered', 'bounced', 'failed', 'opened', 'clicked')),
    provider TEXT, -- resend, sendgrid, etc.
    provider_message_id TEXT,
    error_message TEXT,
    sent_at DATETIME,
    delivered_at DATETIME,
    opened_at DATETIME,
    clicked_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_logs_to_email ON email_logs(to_email);
CREATE INDEX idx_email_logs_status ON email_logs(status);
CREATE INDEX idx_email_logs_created_at ON email_logs(created_at);

-- Support Tickets
CREATE TABLE support_tickets (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    ticket_number TEXT UNIQUE NOT NULL, -- TKT-2026-001
    client_id TEXT NOT NULL REFERENCES clients(id),
    assigned_agent_id TEXT REFERENCES employees(id),
    subject TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_client', 'resolved', 'closed')),
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    category TEXT,
    tags TEXT, -- JSON array
    resolved_at DATETIME,
    closed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_support_tickets_client_id ON support_tickets(client_id);
CREATE INDEX idx_support_tickets_assigned_agent ON support_tickets(assigned_agent_id);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
```

### 3.5 Learning Platform

```sql
-- Learning Modules (Courses)
CREATE TABLE learning_modules (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    short_description TEXT,
    category TEXT, -- "networking", "web", "linux", "crypto", etc.
    difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    estimated_hours REAL,
    thumbnail_url TEXT,
    prerequisites TEXT, -- JSON array of module IDs
    learning_objectives TEXT, -- JSON array
    tags TEXT, -- JSON array
    is_published INTEGER DEFAULT 0,
    is_free INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_learning_modules_category ON learning_modules(category);
CREATE INDEX idx_learning_modules_difficulty ON learning_modules(difficulty);
CREATE INDEX idx_learning_modules_is_published ON learning_modules(is_published);

-- Lessons
CREATE TABLE lessons (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    module_id TEXT NOT NULL REFERENCES learning_modules(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    content TEXT, -- Markdown/HTML content
    content_type TEXT DEFAULT 'markdown',
    video_url TEXT,
    video_duration_seconds INTEGER,
    lab_config TEXT, -- JSON for interactive labs
    sort_order INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 0,
    is_free_preview INTEGER DEFAULT 0,
    estimated_minutes INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(module_id, slug)
);

CREATE INDEX idx_lessons_module_id ON lessons(module_id);
CREATE INDEX idx_lessons_is_published ON lessons(is_published);

-- Quizzes
CREATE TABLE quizzes (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
    module_id TEXT REFERENCES learning_modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    passing_score INTEGER DEFAULT 70, -- Percentage
    time_limit_minutes INTEGER,
    max_attempts INTEGER DEFAULT 3,
    shuffle_questions INTEGER DEFAULT 1,
    show_correct_answers INTEGER DEFAULT 1,
    is_published INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Quiz Questions
CREATE TABLE quiz_questions (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('single_choice', 'multiple_choice', 'true_false', 'fill_blank', 'code')),
    question TEXT NOT NULL,
    explanation TEXT,
    options TEXT, -- JSON array
    correct_answer TEXT NOT NULL, -- JSON
    points INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);

-- User Progress
CREATE TABLE user_progress (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id TEXT REFERENCES learning_modules(id) ON DELETE CASCADE,
    lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
    quiz_id TEXT REFERENCES quizzes(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'failed')),
    score INTEGER, -- Percentage
    time_spent_seconds INTEGER DEFAULT 0,
    attempts INTEGER DEFAULT 0,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, module_id, lesson_id, quiz_id)
);

CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_module_id ON user_progress(module_id);
CREATE INDEX idx_user_progress_status ON user_progress(status);

-- Quiz Attempts
CREATE TABLE quiz_attempts (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    answers TEXT NOT NULL, -- JSON: { questionId: answer }
    score INTEGER NOT NULL, -- Percentage
    passed INTEGER NOT NULL,
    time_spent_seconds INTEGER,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
);

CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
```

---

## 4. API Design

### 4.1 REST Endpoints (v1)

```
Authentication
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
POST   /api/v1/auth/verify-email
POST   /api/v1/auth/verify-email/resend
GET    /api/v1/auth/me
PUT    /api/v1/auth/me
PUT    /api/v1/auth/password
POST   /api/v1/auth/2fa/enable
POST   /api/v1/auth/2fa/verify
POST   /api/v1/auth/2fa/disable
GET    /api/v1/auth/sessions
DELETE /api/v1/auth/sessions/:id
DELETE /api/v1/auth/sessions

Users (Admin)
GET    /api/v1/users
GET    /api/v1/users/:id
POST   /api/v1/users
PUT    /api/v1/users/:id
DELETE /api/v1/users/:id
POST   /api/v1/users/:id/activate
POST   /api/v1/users/:id/suspend
GET    /api/v1/users/:id/roles
POST   /api/v1/users/:id/roles
DELETE /api/v1/users/:id/roles/:roleId

Roles & Permissions
GET    /api/v1/roles
GET    /api/v1/roles/:id
POST   /api/v1/roles
PUT    /api/v1/roles/:id
DELETE /api/v1/roles/:id
GET    /api/v1/permissions

Clients (CRM)
GET    /api/v1/clients
GET    /api/v1/clients/:id
POST   /api/v1/clients
PUT    /api/v1/clients/:id
DELETE /api/v1/clients/:id
POST   /api/v1/clients/:id/activate
POST   /api/v1/clients/:id/suspend
GET    /api/v1/clients/:id/orders
GET    /api/v1/clients/:id/api-keys
GET    /api/v1/clients/:id/messages
GET    /api/v1/clients/:id/tickets
GET    /api/v1/clients/export

Products & Categories
GET    /api/v1/categories
GET    /api/v1/categories/:id
POST   /api/v1/categories
PUT    /api/v1/categories/:id
DELETE /api/v1/categories/:id

GET    /api/v1/products
GET    /api/v1/products/:id
POST   /api/v1/products
PUT    /api/v1/products/:id
DELETE /api/v1/products/:id
GET    /api/v1/products/:id/inventory

Orders
GET    /api/v1/orders
GET    /api/v1/orders/:id
POST   /api/v1/orders
PUT    /api/v1/orders/:id
POST   /api/v1/orders/:id/status
POST   /api/v1/orders/:id/assign
POST   /api/v1/orders/:id/approve
POST   /api/v1/orders/:id/cancel
POST   /api/v1/orders/:id/refund
GET    /api/v1/orders/:id/invoice
POST   /api/v1/orders/:id/invoice/send

Payments
POST   /api/v1/payments/intent
POST   /api/v1/payments/webhook
GET    /api/v1/payments/:id

API Keys
GET    /api/v1/api-keys
GET    /api/v1/api-keys/:id
POST   /api/v1/api-keys
PUT    /api/v1/api-keys/:id
POST   /api/v1/api-keys/:id/rotate
POST   /api/v1/api-keys/:id/revoke
GET    /api/v1/api-keys/:id/usage
GET    /api/v1/api-keys/stats

Messaging
GET    /api/v1/conversations
GET    /api/v1/conversations/:id
POST   /api/v1/conversations
PUT    /api/v1/conversations/:id
DELETE /api/v1/conversations/:id
GET    /api/v1/conversations/:id/messages
POST   /api/v1/conversations/:id/messages
PUT    /api/v1/messages/:id
DELETE /api/v1/messages/:id
POST   /api/v1/messages/:id/read

Notifications
GET    /api/v1/notifications
PUT    /api/v1/notifications/:id/read
PUT    /api/v1/notifications/read-all

Email
POST   /api/v1/email/send
GET    /api/v1/email/templates
POST   /api/v1/email/templates
PUT    /api/v1/email/templates/:id
GET    /api/v1/email/logs

Support Tickets
GET    /api/v1/tickets
GET    /api/v1/tickets/:id
POST   /api/v1/tickets
PUT    /api/v1/tickets/:id
POST   /api/v1/tickets/:id/assign
POST   /api/v1/tickets/:id/status
POST   /api/v1/tickets/:id/messages

Learning
GET    /api/v1/learning/modules
GET    /api/v1/learning/modules/:id
GET    /api/v1/learning/modules/:id/lessons
GET    /api/v1/learning/lessons/:id
GET    /api/v1/learning/quizzes/:id
POST   /api/v1/learning/quizzes/:id/attempt
GET    /api/v1/learning/progress
GET    /api/v1/learning/progress/:moduleId

Dashboard & Analytics
GET    /api/v1/dashboard/stats
GET    /api/v1/dashboard/charts/sales
GET    /api/v1/dashboard/charts/orders
GET    /api/v1/dashboard/charts/clients
GET    /api/v1/dashboard/charts/products
GET    /api/v1/dashboard/charts/api-usage
GET    /api/v1/dashboard/activities

Audit & System
GET    /api/v1/audit-logs
GET    /api/v1/health
GET    /api/v1/version
```

### 4.2 API Versioning
- URL-based: `/api/v1/`
- Headers: `Accept: application/vnd.minza.v1+json`
- Deprecation: 12-month notice, `Sunset` header

### 4.3 Rate Limiting
| Tier | Requests/min | Requests/day |
|------|-------------|--------------|
| Anonymous | 30 | 500 |
| Authenticated (Client) | 60 | 10,000 |
| Authenticated (Employee) | 120 | 50,000 |
| API Key | Per-key config | Per-key config |

---

## 5. Frontend Architecture

### 5.1 Route Structure (React Router v6)

```
/                                    # Public landing
/login                               # Login
/register                            # Registration
/forgot-password                     # Password reset request
/reset-password/:token               # Password reset form
/verify-email/:token                 # Email verification

/app                                 # Authenticated shell
  /dashboard                         # Role-based dashboard
  /clients                           # Client list (admin/manager)
  /clients/:id                       # Client detail
  /products                          # Product catalog
  /products/:id                      # Product detail
  /cart                              # Shopping cart
  /checkout                          # Checkout flow
  /orders                            # Order list
  /orders/:id                        # Order detail
  /api-keys                          # API key management
  /messages                          # Messaging center
  /messages/:conversationId          # Conversation view
  /tickets                           # Support tickets
  /tickets/:id                       # Ticket detail
  /notifications                     # Notification center
  /profile                           # User profile
  /settings                          # Account settings
  /settings/security                 # 2FA, sessions, password
  /learning                          # Learning dashboard
  /learning/modules                  # Course catalog
  /learning/modules/:id              # Module overview
  /learning/modules/:id/lessons/:lessonId  # Lesson view
  /learning/quizzes/:id              # Quiz attempt

/admin                               # Admin-only routes
  /dashboard                         # Admin analytics dashboard
  /users                             # User management
  /users/:id                         # User detail
  /roles                             # Role management
  /employees                         # Employee management
  /employees/:id                     # Employee detail
  /products                          # Product management
  /categories                        # Category management
  /orders                            # All orders
  /orders/:id                        # Order management
  /invoices                          # Invoice management
  /api-keys                          # All API keys
  /api-keys/usage                    # API usage analytics
  /tickets                           # All tickets
  /email                             # Email templates & logs
  /audit-logs                        # Audit log viewer
  /settings                          # Platform settings
  /demo                              # Demo data management
```

### 5.2 State Management

| Layer | Tool | Purpose |
|-------|------|---------|
| Server State | TanStack Query (React Query) | API caching, mutations, synchronization |
| Client State | Zustand | UI state, auth user, theme, sidebar |
| Forms | React Hook Form + Zod | Validation, submission |
| Real-time | Socket.io Client / Pusher | Messages, notifications, presence |

### 5.3 Component Architecture

```
packages/ui/
├── primitives/           # Unstyled, accessible base components
│   ├── Button/
│   ├── Input/
│   ├── Select/
│   ├── Dialog/
│   ├── Dropdown/
│   ├── Tabs/
│   ├── Toast/
│   ├── Tooltip/
│   ├── Avatar/
│   ├── Badge/
│   ├── Table/
│   ├── Form/
│   └── index.ts
├── components/           # Styled, composed components
│   ├── Layout/
│   │   ├── AppShell/
│   │   ├── Sidebar/
│   │   ├── Header/
│   │   └── Footer/
│   ├── DataDisplay/
│   │   ├── DataTable/
│   │   ├── StatCard/
│   │   ├── Chart/
│   │   ├── Progress/
│   │   └── Timeline/
│   ├── Forms/
│   │   ├── FormField/
│   │   ├── SearchInput/
│   │   ├── DateRangePicker/
│   │   └── FileUpload/
│   ├── Feedback/
│   │   ├── Alert/
│   │   ├── ConfirmDialog/
│   │   ├── EmptyState/
│   │   ├── LoadingState/
│   │   └── ErrorBoundary/
│   └── Navigation/
│       ├── Breadcrumbs/
│       ├── Pagination/
│       └── Stepper/
├── charts/               # Chart components (Recharts wrapper)
│   ├── LineChart/
│   ├── BarChart/
│   ├── AreaChart/
│   ├── PieChart/
│   └── ComposedChart/
├── theme/
│   ├── tokens.ts         # Design tokens (colors, spacing, radii)
│   ├── light.ts
│   ├── dark.ts
│   └── ThemeProvider.tsx
├── hooks/
│   ├── useTheme.ts
│   ├── useMediaQuery.ts
│   ├── useLocalStorage.ts
│   └── useDebounce.ts
└── index.ts
```

---

## 6. Security Implementation

### 6.1 Password Hashing
- **Algorithm:** Argon2id (via `@node-rs/argon2`)
- **Params:** memory=64MB, iterations=3, parallelism=4

### 6.2 JWT Tokens
- **Access Token:** 15 min, RS256, JWKS rotation
- **Refresh Token:** 30 days, rotating, stored hashed in DB
- **Claims:** `sub`, `email`, `roles`, `permissions`, `sessionId`, `type`

### 6.3 API Key Security
- **Generation:** `minza_{env}_{base64url(32 bytes)}` → prefix + secret
- **Storage:** Only Argon2id hash stored
- **Display:** Full key shown **once** on creation
- **Validation:** Constant-time comparison

### 6.4 Rate Limiting
- **Algorithm:** Sliding window log (Redis/Upstash) or in-memory for dev
- **Headers:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After`

### 6.5 CORS & Headers
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' wss: https:;
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

### 6.6 Input Validation
- **Library:** Zod schemas for every endpoint
- **Sanitization:** DOMPurify for HTML content
- **File Uploads:** Type validation, size limits, virus scan (ClamAV in prod)

---

## 7. Deployment Configuration

### 7.1 Vercel (Web + API)
```json
// vercel.json
{
  "buildCommand": "pnpm run build:web",
  "outputDirectory": "apps/web/dist",
  "framework": "vite",
  "functions": {
    "api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/api/:path*", "destination": "/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### 7.2 Environment Variables

```bash
# .env.example
# Database
TURSO_DATABASE_URL=libsql://minza-xyz.turso.io
TURSO_AUTH_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Auth
JWT_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...
JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\n...
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d
SESSION_SECRET=your-session-secret-min-32-chars

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@minza.io
EMAIL_REPLY_TO=support@minza.io

# Realtime (Pusher)
PUSHER_APP_ID=...
PUSHER_KEY=...
PUSHER_SECRET=...
PUSHER_CLUSTER=mt1

# Payments (Stripe)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Storage (Turso handles DB, but for files)
AWS_S3_BUCKET=minza-files
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...

# Feature Flags
ENABLE_DEMO_MODE=true
ENABLE_LEARNING=true
ENABLE_MESSAGING=true
ENABLE_API_KEYS=true

# Build
VITE_API_URL=https://api.minza.io
VITE_APP_URL=https://minza.io
VITE_PUSHER_KEY=...
VITE_STRIPE_PUBLISHABLE_KEY=...
```

### 7.3 Capacitor (Android)

```json
// apps/mobile/capacitor.config.json
{
  "appId": "io.minza.app",
  "appName": "MINZA",
  "webDir": "../web/dist",
  "server": {
    "url": "https://minza.io",
    "cleartext": false
  },
  "android": {
    "buildOptions": {
      "keystorePath": "release.keystore",
      "keystoreAlias": "minza",
      "keystorePassword": "$ENV:ANDROID_KEYSTORE_PASSWORD",
      "keyPassword": "$ENV:ANDROID_KEY_PASSWORD"
    },
    "permissions": [
      "INTERNET",
      "ACCESS_NETWORK_STATE",
      "CAMERA",
      "READ_EXTERNAL_STORAGE",
      "WRITE_EXTERNAL_STORAGE"
    ]
  },
  "plugins": {
    "PushNotifications": {
      "presentationOptions": ["badge", "sound", "alert"]
    },
    "LocalNotifications": {
      "smallIcon": "ic_stat_icon",
      "iconColor": "#4F46E5"
    },
    "SplashScreen": {
      "launchShowDuration": 2000,
      "backgroundColor": "#1E293B",
      "showSpinner": false
    }
  }
}
```

### 7.4 Tauri (Windows)

```json
// apps/desktop/src-tauri/tauri.conf.json
{
  "build": {
    "beforeBuildCommand": "pnpm run build:web",
    "beforeDevCommand": "pnpm run dev:web",
    "devPath": "http://localhost:5173",
    "distDir": "../web/dist"
  },
  "package": {
    "productName": "MINZA",
    "version": "1.0.0"
  },
  "tauri": {
    "allowlist": {
      "all": false,
      "window": { "all": true },
      "shell": { "all": false, "open": true },
      "fs": { "all": false, "readFile": true, "writeFile": true, "readDir": true, "copyFile": true, "createDir": true, "removeFile": true, "removeDir": true },
      "notification": { "all": true },
      "dialog": { "all": true },
      "clipboard": { "all": true },
      "protocol": { "all": true }
    },
    "bundle": {
      "active": true,
      "targets": "msi",
      "icon": ["icons/icon.ico", "icons/icon.png"],
      "windows": {
        "certificateThumbprint": "$ENV:TAURI_CERT_THUMBPRINT",
        "digestAlgorithm": "sha256",
        "timestampUrl": "http://timestamp.digicert.com"
      }
    },
    "security": {
      "csp": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https: wss:;"
    },
    "windows": [
      {
        "title": "MINZA",
        "width": 1280,
        "height": 800,
        "minWidth": 1024,
        "minHeight": 768
      }
    ]
  }
}
```

---

## 8. GitHub Actions Workflows

### 8.1 CI Pipeline (`.github/workflows/ci.yml`)

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  TURBO_TOKEN: ${{ secrets.TURBO_TOKEN }}
  TURBO_TEAM: ${{ secrets.TURBO_TEAM }}

jobs:
  lint-and-typecheck:
    name: Lint & Typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run lint
      - run: pnpm run typecheck

  test:
    name: Tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: minza_test
        ports: 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run db:migrate:test
      - run: pnpm run test -- --coverage
      - uses: codecov/codecov-action@v3

  build-web:
    name: Build Web
    runs-on: ubuntu-latest
    needs: [lint-and-typecheck, test]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run build:web
      - uses: actions/upload-artifact@v4
        with:
          name: web-dist
          path: apps/web/dist
          retention-days: 7

  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm audit --audit-level=high
      - uses: github/super-linter@v5
        env:
          VALIDATE_TYPESCRIPT_ES: true
          VALIDATE_JAVASCRIPT_ES: true
```

### 8.2 Web Deploy (`.github/workflows/web-deploy.yml`)

```yaml
name: Deploy Web

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    name: Deploy to Vercel
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run build:web
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

### 8.3 Android Build (`.github/workflows/android-build.yml`)

```yaml
name: Build Android APK

on:
  push:
    branches: [main]
    tags: ['v*']
  workflow_dispatch:

jobs:
  build:
    name: Build APK
    runs-on: ubuntu-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - uses: android-actions/setup-android@v3
      - run: pnpm install --frozen-lockfile
      - run: pnpm run build:web
      - run: pnpm run cap:sync
      - run: pnpm run cap:build:android
      - uses: actions/upload-artifact@v4
        with:
          name: android-apk
          path: apps/mobile/android/app/build/outputs/apk/release/*.apk
          retention-days: 30

  release:
    name: Create Release
    needs: build
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: android-apk
          path: artifacts
      - uses: softprops/action-gh-release@v1
        with:
          files: artifacts/*.apk
          generate_release_notes: true
```

### 8.4 Windows Build (`.github/workflows/windows-build.yml`)

```yaml
name: Build Windows MSI

on:
  push:
    branches: [main]
    tags: ['v*']
  workflow_dispatch:

jobs:
  build:
    name: Build MSI
    runs-on: windows-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - uses: tauri-apps/tauri-action@v0
        with:
          tagName: ${{ github.ref_name }}
          releaseId: ${{ github.event.release.id }}
          args: --target x86_64-pc-windows-msvc
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          TAURI_CERT_THUMBPRINT: ${{ secrets.TAURI_CERT_THUMBPRINT }}
          TAURI_CERT_PASSWORD: ${{ secrets.TAURI_CERT_PASSWORD }}
          TAURI_PRIVATE_KEY: ${{ secrets.TAURI_PRIVATE_KEY }}
          TAURI_KEY_PASSWORD: ${{ secrets.TAURI_KEY_PASSWORD }}
```

---

## 9. Development Phases

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| 1. Research & Architecture | 1 week | SPEC.md, ARCHITECTURE.md, DB schema, repo setup |
| 2. Database Design & Migrations | 1 week | Migration files, seed scripts, Turso setup |
| 3. Authentication & Permissions | 2 weeks | Auth API, RBAC, JWT, sessions, 2FA stub |
| 4. Core Frontend & Dashboards | 2 weeks | Design system, layouts, role-based routing, dashboards |
| 5. CRM & Order Management | 2 weeks | Clients, products, orders, invoices, payments |
| 6. API Key Management | 1 week | Key generation, scopes, rate limiting, usage analytics |
| 7. Email & Messaging | 1.5 weeks | Templates, conversation UI, real-time, notifications |
| 8. Employee Management | 1 week | Employee CRUD, assignments, audit logs |
| 9. Cybersecurity Learning | 2 weeks | Modules, lessons, quizzes, progress, labs |
| 10. Android & Windows Packaging | 1 week | Capacitor/Tauri config, build pipelines, signing |
| 11. Testing & Security Review | 1.5 weeks | E2E tests, penetration testing, load testing |
| 12. Deployment & Documentation | 1 week | Vercel deploy, docs, runbooks, training |

**Total Estimate: ~16 weeks (4 months)**

---

## 10. Demo Data Specification

### 10.1 Users
| Role | Count | Identifier Pattern |
|------|-------|-------------------|
| Super Admin | 1 | `superadmin@minza.demo` |
| Administrators | 2 | `admin{1,2}@minza.demo` |
| Managers | 3 | `manager{1,2,3}@minza.demo` |
| Support Agents | 5 | `support{1..5}@minza.demo` |
| Demo Clients | 30 | `client{1..30}@minza.demo` |

All demo users:
- Password: `Demo123!` (hashed)
- Email verified: true
- `is_demo` flag on client records
- Clear "DEMO ACCOUNT" badges in UI

### 10.2 Products (20)
- 8 Cybersecurity Courses (digital)
- 5 Consulting Services (service)
- 4 Security Tools (product)
- 3 Subscription Plans (subscription)

### 10.3 Orders (50)
- Mixed statuses across all 8 states
- 15 paid/completed
- 10 pending/awaiting_payment
- 5 processing/approved
- 10 cancelled/refunded
- 10 demo client orders

### 10.4 Learning Content
- 13 Modules (matching spec topics)
- ~65 Lessons (5 per module avg)
- 13 Quizzes (1 per module)
- ~130 Questions (10 per quiz)

---

## 11. Testing Strategy

| Type | Tool | Coverage Target |
|------|------|-----------------|
| Unit | Vitest | 80% |
| Integration | Vitest + Testcontainers | 70% |
| E2E | Playwright | Critical paths |
| Contract | Pact | API contracts |
| Visual | Chromatic | UI components |
| Security | OWASP ZAP | CI pipeline |
| Load | k6 | 1000 concurrent users |

---

## 12. Documentation Deliverables

| Document | Audience | Format |
|----------|----------|--------|
| API Reference | Developers | OpenAPI/Swagger + Redoc |
| Architecture Decision Records | Engineers | Markdown (docs/adr/) |
| Administrator Guide | Admins | Markdown + Screenshots |
| Client User Guide | Clients | Markdown + Video |
| Developer Onboarding | New hires | Markdown |
| Security Documentation | Security team | Markdown |
| Deployment Runbooks | DevOps | Markdown |
| Database Schema Diagram | All | Mermaid/DBML |

---

## 13. Success Criteria (Definition of Done)

- [ ] All 20 phases complete with working code
- [ ] 100% of API endpoints implemented and tested
- [ ] Web app deployed to Vercel, accessible via custom domain
- [ ] Android APK installs and runs on Android 10+
- [ ] Windows MSI installs and runs on Windows 10/11
- [ ] All 6 roles enforce permissions on backend
- [ ] Demo data generator creates consistent dataset in < 60s
- [ ] Learning platform: 13 modules, 65 lessons, 13 quizzes functional
- [ ] Zero critical/high security findings in OWASP ZAP scan
- [ ] Lighthouse score ≥ 90 (Performance, Accessibility, Best Practices, SEO)
- [ ] Test coverage ≥ 80% unit, ≥ 70% integration
- [ ] Documentation complete for all deliverables in Section 12
- [ ] DEVELOPMENT_STATUS.md updated with final status