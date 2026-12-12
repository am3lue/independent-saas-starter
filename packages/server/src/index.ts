import { config } from 'dotenv';
config({ path: '../../.env' });

import express from 'express';
import cors from 'cors';
import { createClient } from '@libsql/client/http';
import { drizzle } from 'drizzle-orm/libsql';
import { hashPassword, verifyPassword } from '@minza/security';
import { createAccessToken, verifyAccessToken, verifyRefreshToken, createRefreshToken } from '@minza/security';
import { eq, and, or } from 'drizzle-orm';

import * as coreSchema from '@minza/database/src/schema/core';
import * as commerceSchema from '@minza/database/src/schema/commerce';
import * as apiKeysSchema from '@minza/database/src/schema/api-keys';
import * as messagingSchema from '@minza/database/src/schema/messaging';
import * as learningSchema from '@minza/database/src/schema/learning';

const schema = {
  ...coreSchema,
  ...commerceSchema,
  ...apiKeysSchema,
  ...messagingSchema,
  ...learningSchema,
};

export const app = express();
const PORT = process.env.PORT || 3000;

const url = process.env.TURSO_DATABASE_URL || 'file:/home/blue/Desktop/independent-saas-starter/packages/database/local.db';
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

const client = createClient({ url, authToken });
const db = drizzle(client, { schema });

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ============================================================================
// AUTH MIDDLEWARE
// ============================================================================

interface AuthRequest extends express.Request {
  user?: {
    id: string;
    email: string;
    roles: string[];
    permissions: string[];
  };
}

async function authenticate(req: AuthRequest, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.slice(7);
  const payload = await verifyAccessToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // Get user roles and permissions from DB
  const userRoles = await db.select().from(schema.userRoles).where(eq(schema.userRoles.userId, payload.sub));
  const roleIds = userRoles.map(ur => ur.roleId);
  
  const roles = await db.select().from(schema.roles).where(
    roleIds.length > 0 ? or(...roleIds.map(rid => eq(schema.roles.id, rid))) : eq(schema.roles.id, 'none')
  );

  const roleNames = roles.map(r => r.name);

  const rolePerms = await db.select().from(schema.rolePermissions).where(
    roleIds.length > 0 ? or(...roleIds.map(rid => eq(schema.rolePermissions.roleId, rid))) : eq(schema.rolePermissions.roleId, 'none')
  );

  const permissionIds = rolePerms.map(rp => rp.permissionId);
  const permissions = await db.select().from(schema.permissions).where(
    permissionIds.length > 0 ? or(...permissionIds.map(pid => eq(schema.permissions.id, pid))) : eq(schema.permissions.id, 'none')
  );

  const permNames = permissions.map(p => p.name);

  req.user = {
    id: payload.sub,
    email: payload.email,
    roles: roleNames,
    permissions: permNames,
  };

  next();
}

function requirePermission(permission: string) {
  return (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    if (!req.user.permissions.includes(permission) && !req.user.permissions.includes('*:*')) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// ============================================================================
// Initialize JWT keys at startup
// ============================================================================

async function initializeJwtKeys() {
  // Check if keys need generation (placeholder or missing)
  const privateKeyPlaceholder = process.env.JWT_PRIVATE_KEY?.includes('PLACEHOLDER');
  const publicKeyPlaceholder = process.env.JWT_PUBLIC_KEY?.includes('PLACEHOLDER');
  
  if (!privateKeyPlaceholder && !publicKeyPlaceholder && process.env.JWT_PRIVATE_KEY && process.env.JWT_PUBLIC_KEY) {
    console.log('✅ Using JWT keys from environment configuration');
    return;
  }
  
  try {
    const { privateKey, publicKey } = await globalThis.crypto.subtle.generateKey(
      { name: 'RSA', modulusLength: 2048, publicExponent: new Uint8Array([0x01, 0x00, 0x01]) },
      true,
      ['encrypt', 'decrypt']
    );
    
    const exportKey = async (key: CryptoKey, format: 'pkcs8' | 'spki') => {
      const exported = await globalThis.crypto.subtle.exportKey(format, key);
      const b64 = Buffer.from(exported).toString('base64');
      const lines = [];
      for (let i = 0; i < b64.length; i += 64) {
        lines.push(b64.substring(i, i + 64));
      }
      return `-----BEGIN ${format === 'pkcs8' ? 'PRIVATE' : 'PUBLIC'} KEY-----\n${lines.join('\n')}\n-----END ${format === 'pkcs8' ? 'PRIVATE' : 'PUBLIC'} KEY-----\n`;
    };
    
    const privateKeyPem = await exportKey(privateKey, 'pkcs8');
    const publicKeyPem = await exportKey(publicKey, 'spki');
    
    // Set environment variables for the security package
    process.env.JWT_PRIVATE_KEY = privateKeyPem;
    process.env.JWT_PUBLIC_KEY = publicKeyPem;
    
    console.log('✅ Generated new RSA JWT keys at startup');
  } catch (e) {
    console.warn('⚠️  Could not generate JWT keys, authentication may fail');
    throw e;
  }
}

// ============================================================================
// AUTH ROUTES
// ============================================================================

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existing = await db.select().from(schema.users).where(eq(schema.users.email, email));
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await hashPassword(password);
    const id = crypto.randomUUID();

    await db.insert(schema.users).values({
      id,
      email,
      emailVerified: 0,
      passwordHash,
      firstName,
      lastName,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Assign client role by default
    const clientRole = await db.select().from(schema.roles).where(eq(schema.roles.name, 'client')).limit(1);
    if (clientRole.length > 0) {
      await db.insert(schema.userRoles).values({
        userId: id,
        roleId: clientRole[0].id,
        assignedBy: id,
        assignedAt: new Date(),
      });
    }

    res.json({ success: true, message: 'Registration successful' });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const users = await db.select().from(schema.users).where(eq(schema.users.email, email));
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is not active' });
    }

    // Get roles and permissions
    const userRoles = await db.select().from(schema.userRoles).where(eq(schema.userRoles.userId, user.id));
    const roleIds = userRoles.map(ur => ur.roleId);
    const roles = roleIds.length > 0 ? await db.select().from(schema.roles).where(
      or(...roleIds.map(rid => eq(schema.roles.id, rid)))
    ) : [];

    const roleNames = roles.map(r => r.name);
    const rolePerms = roleIds.length > 0 ? await db.select().from(schema.rolePermissions).where(
      or(...roleIds.map(rid => eq(schema.rolePermissions.roleId, rid)))
    ) : [];

    const permissionIds = rolePerms.map(rp => rp.permissionId);
    const permissions = permissionIds.length > 0 ? await db.select().from(schema.permissions).where(
      or(...permissionIds.map(pid => eq(schema.permissions.id, pid)))
    ) : [];

    const permNames = permissions.map(p => p.name);

    // Create tokens
    const accessToken = await createAccessToken({
      sub: user.id,
      email: user.email,
      roles: roleNames,
      permissions: permNames,
      sessionId: crypto.randomUUID(),
    });

    const refreshToken = await createRefreshToken({
      sub: user.id,
      email: user.email,
      roles: roleNames,
      permissions: permNames,
      sessionId: crypto.randomUUID(),
    });

    // Store session (delete existing session for this user first to avoid UNIQUE constraint issues)
    await db.delete(schema.sessions).where(eq(schema.sessions.userId, user.id));
    const sessionId = crypto.randomUUID();
    await db.insert(schema.sessions).values({
      id: sessionId,
      userId: user.id,
      tokenHash: accessToken.slice(0, 100), // Store prefix
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      createdAt: new Date(),
    });

    await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, user.id));

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: roleNames,
        permissions: permNames,
      },
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/v1/auth/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const users = await db.select().from(schema.users).where(eq(schema.users.id, req.user!.id));
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = users[0];
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roles: req.user!.roles,
          permissions: req.user!.permissions,
        },
        roles: req.user!.roles,
        permissions: req.user!.permissions,
      },
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/v1/auth/logout', authenticate, async (req: AuthRequest, res) => {
  res.json({ success: true, message: 'Logged out' });
});

// Initialize JWT keys, then register routes. `appReady` is awaited by the
// Vercel serverless entrypoint before it hands a request to Express.
export const appReady = initializeJwtKeys().catch((err) => {
  console.error('Failed to initialize JWT keys, continuing with fallback:', err.message);
}).then(() => {
  // ============================================================================
  // CLIENTS (CRM)
  // ============================================================================

  app.get('/api/v1/clients', authenticate, requirePermission('clients:read'), async (req: AuthRequest, res) => {
    try {
      const clients = await db.select().from(schema.clients);
      res.json({ success: true, data: clients });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/clients/:id', authenticate, requirePermission('clients:read'), async (req: AuthRequest, res) => {
    try {
      const clients = await db.select().from(schema.clients).where(eq(schema.clients.id, req.params.id));
      if (clients.length === 0) return res.status(404).json({ error: 'Client not found' });
      res.json({ success: true, data: clients[0] });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/v1/clients', authenticate, requirePermission('clients:create'), async (req: AuthRequest, res) => {
    try {
      const id = crypto.randomUUID();
      await db.insert(schema.clients).values({
        id,
        ...req.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      res.json({ success: true, data: { id } });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // PRODUCTS
  // ============================================================================

  app.get('/api/v1/products', authenticate, requirePermission('products:read'), async (req: AuthRequest, res) => {
    try {
      const products = await db.select().from(schema.products);
      res.json({ success: true, data: products });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/products/:id', authenticate, requirePermission('products:read'), async (req: AuthRequest, res) => {
    try {
      const products = await db.select().from(schema.products).where(eq(schema.products.id, req.params.id));
      if (products.length === 0) return res.status(404).json({ error: 'Product not found' });
      res.json({ success: true, data: products[0] });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // ORDERS
  // ============================================================================

  app.get('/api/v1/orders', authenticate, requirePermission('orders:read'), async (req: AuthRequest, res) => {
    try {
      const orders = await db.select().from(schema.orders);
      res.json({ success: true, data: orders });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/v1/orders', authenticate, requirePermission('orders:create'), async (req: AuthRequest, res) => {
    try {
      const id = `ord-${Date.now()}`;
      await db.insert(schema.orders).values({
        id,
        orderNumber: `ORD-2026-${Date.now().toString().slice(-6)}`,
        ...req.body,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      res.json({ success: true, data: { id } });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // LEARNING
  // ============================================================================

  app.get('/api/v1/learning/modules', authenticate, requirePermission('learning:read'), async (req: AuthRequest, res) => {
    try {
      const modules = await db.select().from(schema.learningModules).where(eq(schema.learningModules.isPublished, 1));
      res.json({ success: true, data: modules });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/learning/modules/:id', authenticate, requirePermission('learning:read'), async (req: AuthRequest, res) => {
    try {
      const modules = await db.select().from(schema.learningModules).where(eq(schema.learningModules.id, req.params.id));
      if (modules.length === 0) return res.status(404).json({ error: 'Module not found' });
      res.json({ success: true, data: modules[0] });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/learning/modules/:id/lessons', authenticate, requirePermission('learning:read'), async (req: AuthRequest, res) => {
    try {
      const lessons = await db.select().from(schema.lessons).where(
        and(eq(schema.lessons.moduleId, req.params.id), eq(schema.lessons.isPublished, 1))
      );
      res.json({ success: true, data: lessons });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/learning/lessons/:id', authenticate, requirePermission('learning:read'), async (req: AuthRequest, res) => {
    try {
      const lessons = await db.select().from(schema.lessons).where(eq(schema.lessons.id, req.params.id));
      if (lessons.length === 0) return res.status(404).json({ error: 'Lesson not found' });
      res.json({ success: true, data: lessons[0] });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // ADMIN READ ENDPOINTS
  // ============================================================================

  app.get('/api/v1/users', authenticate, requirePermission('users:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.users);
      res.json({
        success: true,
        data: rows.map(u => ({
          id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName,
          status: u.status, emailVerified: u.emailVerified, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt,
        })),
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/users/:id', authenticate, requirePermission('users:read'), async (req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.users).where(eq(schema.users.id, req.params.id));
      if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
      const u = rows[0];
      const { passwordHash: _passwordHash, ...safe } = u;
      res.json({ success: true, data: safe });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/roles', authenticate, requirePermission('roles:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.roles);
      res.json({ success: true, data: rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/categories', authenticate, requirePermission('categories:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.categories);
      res.json({ success: true, data: rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/api-keys', authenticate, requirePermission('api_keys:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.apiKeys);
      res.json({
        success: true,
        data: rows.map(k => ({
          id: k.id, name: k.name, prefix: k.keyPrefix, status: k.revokedAt ? 'revoked' : 'active',
          lastUsedAt: k.lastUsedAt, createdAt: k.createdAt,
        })),
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/tickets', authenticate, requirePermission('tickets:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.supportTickets);
      res.json({ success: true, data: rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/tickets/:id', authenticate, requirePermission('tickets:read'), async (req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.supportTickets).where(eq(schema.supportTickets.id, req.params.id));
      if (rows.length === 0) return res.status(404).json({ error: 'Ticket not found' });
      res.json({ success: true, data: rows[0] });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/audit-logs', authenticate, requirePermission('audit_logs:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.auditLogs);
      res.json({ success: true, data: rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/v1/conversations', authenticate, requirePermission('conversations:read'), async (_req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(schema.conversations);
      res.json({ success: true, data: rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // DASHBOARD STATS
  // ============================================================================

  app.get('/api/v1/dashboard/stats', authenticate, requirePermission('analytics:read'), async (req: AuthRequest, res) => {
    try {
      const users = await db.select().from(schema.users);
      const clients = await db.select().from(schema.clients);
      const orders = await db.select().from(schema.orders);
      const products = await db.select().from(schema.products);

      const totalSales = orders.reduce((sum, o) => sum + o.totalCents, 0);
      const paidOrders = orders.filter(o => o.status === 'paid' || o.status === 'completed');

      res.json({
        success: true,
        data: {
          totalUsers: users.length,
          activeClients: clients.filter(c => c.status === 'active').length,
          demoClients: clients.filter(c => c.isDemo === 1).length,
          totalOrders: orders.length,
          totalSales,
          paidOrders: paidOrders.length,
          totalProducts: products.length,
          activeProducts: products.filter(p => p.status === 'active').length,
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ============================================================================
  // HEALTH
  // ============================================================================

  app.get('/api/v1/health', async (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  if (!process.env.VERCEL) {
    app.listen(PORT, () => {
      console.log(`🚀 MINZA API server running on http://localhost:${PORT}`);
    });
  }
});