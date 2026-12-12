import { config } from 'dotenv';
config({ path: '../../.env' });

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { sql, eq, and } from 'drizzle-orm';

const url = process.env.TURSO_DATABASE_URL || 'file:./local.db';
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
const client = createClient({ url, authToken });
const db = drizzle(client, { schema });

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 86400000);
}

function randomDaysAgo(maxDays: number): Date {
  return new Date(Date.now() - Math.floor(Math.random() * maxDays) * 86400000);
}

async function seed() {
  console.log('🌱 Seeding database with demo data...');

  try {
    // Test connection
    await client.execute('SELECT 1');
    console.log('✅ Database connection established');

    // 1. Create Roles
    console.log('  Creating roles...');
    const roles = [
      { name: 'super_admin', displayName: 'Super Administrator', description: 'Full system access', isSystem: 1, priority: 100 },
      { name: 'admin', displayName: 'Administrator', description: 'Manage clients, orders, products, employees', isSystem: 1, priority: 80 },
      { name: 'manager', displayName: 'Manager', description: 'Manage assigned clients and orders', isSystem: 1, priority: 60 },
      { name: 'support_agent', displayName: 'Support Agent', description: 'Respond to customer messages and tickets', isSystem: 1, priority: 40 },
      { name: 'client', displayName: 'Client', description: 'Access personal dashboard and place orders', isSystem: 1, priority: 20 },
      { name: 'demo_client', displayName: 'Demo Client', description: 'Simulated customer account', isSystem: 1, priority: 10 },
    ];

    const roleIds: Record<string, string> = {};
    for (const role of roles) {
      const [inserted] = await db.insert(schema.roles).values({
        ...role,
        createdAt: new Date(),
      }).returning({ id: schema.roles.id });
      roleIds[role.name] = inserted.id;
    }
    console.log(`    Created ${roles.length} roles`);

    // 2. Create Permissions
    console.log('  Creating permissions...');
    const resources = ['users', 'roles', 'clients', 'employees', 'products', 'categories', 'orders', 'invoices', 'payments', 'api_keys', 'conversations', 'messages', 'notifications', 'email', 'tickets', 'learning', 'audit_logs', 'settings', 'analytics'];
    const actions = ['create', 'read', 'update', 'delete', 'manage'];
    const permIds: Record<string, string> = {};

    for (const resource of resources) {
      for (const action of actions) {
        const name = `${resource}:${action}`;
        const [inserted] = await db.insert(schema.permissions).values({
          name,
          resource,
          action,
          description: `${action.charAt(0).toUpperCase() + action.slice(1)} ${resource}`,
          createdAt: new Date(),
        }).returning({ id: schema.permissions.id });
        permIds[name] = inserted.id;
      }
    }
    console.log(`    Created ${resources.length * actions.length} permissions`);

    // 3. Assign permissions to roles
    console.log('  Assigning role permissions...');
    const allPerms = Object.values(permIds);
    const rolePerms: Array<{ roleId: string; permissionId: string }> = [];

    // Super Admin gets all permissions
    for (const permId of allPerms) {
      rolePerms.push({ roleId: roleIds.super_admin, permissionId: permId });
    }

    // Admin gets all except users:delete, roles:delete, settings:manage
    for (const [name, permId] of Object.entries(permIds)) {
      if (!['users:delete', 'roles:delete', 'settings:manage'].includes(name)) {
        rolePerms.push({ roleId: roleIds.admin, permissionId: permId });
      }
    }

    // Manager gets clients/orders/employees/analytics read/update
    for (const [name, permId] of Object.entries(permIds)) {
      const [resource, action] = name.split(':') as [string, string];
      if (['clients', 'orders', 'employees', 'analytics'].includes(resource) && !['delete', 'manage'].includes(action)) {
        rolePerms.push({ roleId: roleIds.manager, permissionId: permId });
      }
    }

    // Support gets conversations, messages, tickets, notifications, clients:read
    for (const [name, permId] of Object.entries(permIds)) {
      if (['conversations:read', 'conversations:create', 'messages:read', 'messages:create', 'tickets:read', 'tickets:create', 'notifications:read', 'clients:read'].includes(name)) {
        rolePerms.push({ roleId: roleIds.support_agent, permissionId: permId });
      }
    }

    // Client gets limited permissions
    for (const [name, permId] of Object.entries(permIds)) {
      if (['products:read', 'orders:read', 'orders:create', 'api_keys:read', 'api_keys:create', 'conversations:read', 'conversations:create', 'messages:read', 'messages:create', 'tickets:read', 'tickets:create', 'learning:read'].includes(name)) {
        rolePerms.push({ roleId: roleIds.client, permissionId: permId });
      }
    }

    // Demo client gets minimal permissions
    for (const [name, permId] of Object.entries(permIds)) {
      if (['products:read', 'orders:read', 'learning:read'].includes(name)) {
        rolePerms.push({ roleId: roleIds.demo_client, permissionId: permId });
      }
    }

    for (const rp of rolePerms) {
      await db.insert(schema.rolePermissions).values(rp);
    }
    console.log(`    Assigned ${rolePerms.length} role-permission pairs`);

    // 4. Create Users
    console.log('  Creating users...');
    const passwordHash = await import('@minza/security').then(m => m.hashPassword('Demo123!'));
    const now = new Date();

    const userIds: Record<string, string> = {};

    // Super Admin
    userIds.superadmin = 'superadmin-001';
    await db.insert(schema.users).values({
      id: userIds.superadmin,
      email: 'superadmin@minza.demo',
      emailVerified: 1,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    // Admins (2)
    const adminIds: string[] = [];
    for (let i = 1; i <= 2; i++) {
      const id = `admin-${i.toString().padStart(3, '0')}`;
      adminIds.push(id);
      userIds[`admin${i}`] = id;
      await db.insert(schema.users).values({
        id,
        email: `admin${i}@minza.demo`,
        emailVerified: 1,
        passwordHash,
        firstName: 'Admin',
        lastName: `User ${i}`,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }

    // Managers (3)
    const managerIds: string[] = [];
    for (let i = 1; i <= 3; i++) {
      const id = `manager-${i.toString().padStart(3, '0')}`;
      managerIds.push(id);
      userIds[`manager${i}`] = id;
      await db.insert(schema.users).values({
        id,
        email: `manager${i}@minza.demo`,
        emailVerified: 1,
        passwordHash,
        firstName: 'Manager',
        lastName: `User ${i}`,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }

    // Support Agents (5)
    const supportIds: string[] = [];
    for (let i = 1; i <= 5; i++) {
      const id = `support-${i.toString().padStart(3, '0')}`;
      supportIds.push(id);
      userIds[`support${i}`] = id;
      await db.insert(schema.users).values({
        id,
        email: `support${i}@minza.demo`,
        emailVerified: 1,
        passwordHash,
        firstName: 'Support',
        lastName: `Agent ${i}`,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }

    // Demo Clients (30)
    const demoClientIds: string[] = [];
    for (let i = 1; i <= 30; i++) {
      const id = `demo-client-${i.toString().padStart(3, '0')}`;
      demoClientIds.push(id);
      userIds[`client${i}`] = id;
      await db.insert(schema.users).values({
        id,
        email: `client${i}@minza.demo`,
        emailVerified: 1,
        passwordHash,
        firstName: 'Demo',
        lastName: `Client ${i}`,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }

    console.log(`    Created ${1 + 2 + 3 + 5 + 30} users`);

    // 5. Assign Roles to Users
    console.log('  Assigning roles to users...');
    const userRoleAssignments: Array<{ userId: string; roleId: string }> = [];

    userRoleAssignments.push({ userId: userIds.superadmin, roleId: roleIds.super_admin });
    for (const id of adminIds) userRoleAssignments.push({ userId: id, roleId: roleIds.admin });
    for (const id of managerIds) userRoleAssignments.push({ userId: id, roleId: roleIds.manager });
    for (const id of supportIds) userRoleAssignments.push({ userId: id, roleId: roleIds.support_agent });
    for (const id of demoClientIds) userRoleAssignments.push({ userId: id, roleId: roleIds.demo_client });

    for (const ura of userRoleAssignments) {
      await db.insert(schema.userRoles).values({
        ...ura,
        assignedBy: userIds.superadmin,
        assignedAt: now,
      });
    }
    console.log(`    Assigned ${userRoleAssignments.length} user roles`);

    // 6. Create Employees
    console.log('  Creating employees...');
    const employeeIds: string[] = [];
    const allStaff = [...adminIds, ...managerIds, ...supportIds];
    for (let i = 0; i < allStaff.length; i++) {
      const id = `emp-${(i + 1).toString().padStart(3, '0')}`;
      employeeIds.push(id);
      const dept = i < 2 ? 'Administration' : i < 5 ? 'Management' : 'Support';
      const position = i < 2 ? 'Administrator' : i < 5 ? 'Manager' : 'Support Agent';
      await db.insert(schema.employees).values({
        id,
        userId: allStaff[i],
        employeeId: `EMP-${(i + 1).toString().padStart(3, '0')}`,
        department: dept,
        position,
        hireDate: daysAgo(30),
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`    Created ${employeeIds.length} employees`);

    // 7. Create Clients
    console.log('  Creating clients...');
    const clientIds: string[] = [];
    for (let i = 0; i < demoClientIds.length; i++) {
      const id = `cli-${(i + 1).toString().padStart(3, '0')}`;
      clientIds.push(id);
      const manager = employeeIds[i % employeeIds.length];
      await db.insert(schema.clients).values({
        id,
        userId: demoClientIds[i],
        clientId: `CLI-${(i + 1).toString().padStart(3, '0')}`,
        companyName: `Demo Company ${i + 1}`,
        assignedManagerId: manager,
        status: 'active',
        isDemo: 1,
        tags: JSON.stringify(['demo', 'auto-generated']),
        internalNotes: 'Auto-generated demo client',
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`    Created ${clientIds.length} clients`);

    // 8. Create Categories
    console.log('  Creating categories...');
    const categoryIds: Record<string, string> = {};
    const categories = [
      { name: 'Cybersecurity Courses', slug: 'cybersecurity-courses', description: 'Ethical hacking and security training', sortOrder: 1 },
      { name: 'Consulting Services', slug: 'consulting-services', description: 'Professional security consulting', sortOrder: 2 },
      { name: 'Security Tools', slug: 'security-tools', description: 'Software and hardware security tools', sortOrder: 3 },
      { name: 'Subscription Plans', slug: 'subscription-plans', description: 'Ongoing security services', sortOrder: 4 },
    ];
    for (const cat of categories) {
      const id = crypto.randomUUID();
      categoryIds[cat.slug] = id;
      await db.insert(schema.categories).values({
        id,
        ...cat,
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`    Created ${categories.length} categories`);

    // 9. Create Products (20)
    console.log('  Creating products...');
    const products = [
      { sku: 'CRS-001', name: 'Introduction to Ethical Hacking', slug: 'intro-ethical-hacking', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 9900, description: 'Learn the fundamentals of ethical hacking and penetration testing', shortDescription: 'Beginner-friendly ethical hacking course', status: 'active' as const, isFeatured: 1 },
      { sku: 'CRS-002', name: 'Network Security Fundamentals', slug: 'network-security-fundamentals', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 14900, description: 'Master network protocols, firewalls, and intrusion detection', shortDescription: 'Network security deep dive', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-003', name: 'Web Application Security', slug: 'web-application-security', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 19900, description: 'OWASP Top 10, SQL injection, XSS, and secure coding practices', shortDescription: 'Web app security mastery', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-004', name: 'Linux Security Hardening', slug: 'linux-security-hardening', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 12900, description: 'Secure Linux servers, configure SELinux, auditd, and hardening', shortDescription: 'Linux server hardening', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-005', name: 'API Security & Testing', slug: 'api-security-testing', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 17900, description: 'REST/GraphQL API security, OAuth, JWT, rate limiting', shortDescription: 'API security comprehensive', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-006', name: 'Incident Response & Forensics', slug: 'incident-response-forensics', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 24900, description: 'Digital forensics, malware analysis, incident handling', shortDescription: 'Incident response certification prep', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-007', name: 'Cloud Security (AWS/Azure/GCP)', slug: 'cloud-security', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 29900, description: 'IAM, VPC, encryption, compliance in cloud environments', shortDescription: 'Multi-cloud security architecture', status: 'active' as const, isFeatured: 0 },
      { sku: 'CRS-008', name: 'Secure Code Review', slug: 'secure-code-review', type: 'digital' as const, categoryId: categoryIds['cybersecurity-courses'], priceCents: 15900, description: 'Static analysis, manual review, SAST/DAST integration', shortDescription: 'Code security review techniques', status: 'active' as const, isFeatured: 0 },
      { sku: 'SVC-001', name: 'Penetration Testing Engagement', slug: 'penetration-testing', type: 'service' as const, categoryId: categoryIds['consulting-services'], priceCents: 1500000, description: 'Full-scope penetration test with remediation guidance', shortDescription: 'Comprehensive pentest service', status: 'active' as const, isFeatured: 0 },
      { sku: 'SVC-002', name: 'Vulnerability Assessment', slug: 'vulnerability-assessment', type: 'service' as const, categoryId: categoryIds['consulting-services'], priceCents: 500000, description: 'Automated + manual vulnerability scanning and reporting', shortDescription: 'Vulnerability scan and report', status: 'active' as const, isFeatured: 0 },
      { sku: 'SVC-003', name: 'Security Architecture Review', slug: 'security-architecture-review', type: 'service' as const, categoryId: categoryIds['consulting-services'], priceCents: 750000, description: 'Review system architecture for security gaps', shortDescription: 'Architecture security review', status: 'active' as const, isFeatured: 0 },
      { sku: 'SVC-004', name: 'Compliance Audit (SOC2/ISO27001)', slug: 'compliance-audit', type: 'service' as const, categoryId: categoryIds['consulting-services'], priceCents: 2000000, description: 'Gap analysis and audit preparation', shortDescription: 'Compliance audit readiness', status: 'active' as const, isFeatured: 0 },
      { sku: 'SVC-005', name: 'Security Training Workshop', slug: 'security-training-workshop', type: 'service' as const, categoryId: categoryIds['consulting-services'], priceCents: 250000, description: 'Custom team training on secure development', shortDescription: 'Team security workshop', status: 'active' as const, isFeatured: 0 },
      { sku: 'TOOL-001', name: 'Vulnerability Scanner Pro', slug: 'vulnerability-scanner-pro', type: 'product' as const, categoryId: categoryIds['security-tools'], priceCents: 49900, inventoryQuantity: 100, description: 'Automated vulnerability scanning appliance', shortDescription: 'Network vulnerability scanner', status: 'active' as const, isFeatured: 0 },
      { sku: 'TOOL-002', name: 'Hardware Security Key (FIDO2)', slug: 'hardware-security-key', type: 'product' as const, categoryId: categoryIds['security-tools'], priceCents: 8900, inventoryQuantity: 500, description: 'Phishing-resistant 2FA hardware key', shortDescription: 'FIDO2/WebAuthn security key', status: 'active' as const, isFeatured: 0 },
      { sku: 'TOOL-003', name: 'Network Traffic Analyzer', slug: 'network-traffic-analyzer', type: 'product' as const, categoryId: categoryIds['security-tools'], priceCents: 129900, inventoryQuantity: 20, description: 'Deep packet inspection and anomaly detection', shortDescription: 'Network monitoring appliance', status: 'active' as const, isFeatured: 0 },
      { sku: 'TOOL-004', name: 'Password Manager Enterprise', slug: 'password-manager-enterprise', type: 'product' as const, categoryId: categoryIds['security-tools'], priceCents: 36000, inventoryQuantity: 1000, description: 'Team password management with zero-knowledge encryption', shortDescription: 'Enterprise password manager', status: 'active' as const, isFeatured: 0 },
      { sku: 'SUB-001', name: 'Managed SIEM - Basic', slug: 'managed-siem-basic', type: 'subscription' as const, categoryId: categoryIds['subscription-plans'], priceCents: 29900, description: '24/7 log monitoring, basic alerting', shortDescription: 'Managed SIEM basic tier', status: 'active' as const, isFeatured: 0 },
      { sku: 'SUB-002', name: 'Managed SIEM - Pro', slug: 'managed-siem-pro', type: 'subscription' as const, categoryId: categoryIds['subscription-plans'], priceCents: 99900, description: 'Advanced correlation, threat hunting, compliance reporting', shortDescription: 'Managed SIEM professional', status: 'active' as const, isFeatured: 0 },
      { sku: 'SUB-003', name: 'Continuous Penetration Testing', slug: 'continuous-pentesting', type: 'subscription' as const, categoryId: categoryIds['subscription-plans'], priceCents: 499900, description: 'Monthly automated + quarterly manual pentests', shortDescription: 'Continuous security validation', status: 'active' as const, isFeatured: 0 },
    ];

    const productIds: Record<string, string> = {};
    for (const p of products) {
      const id = crypto.randomUUID();
      productIds[p.sku] = id;
      await db.insert(schema.products).values({
        id,
        ...p,
        images: JSON.stringify([]),
        currency: 'USD',
        taxRate: 0,
        inventoryTracked: 1,
        inventoryQuantity: p.inventoryQuantity || 0,
        lowStockThreshold: 10,
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`    Created ${products.length} products`);

    // 10. Create Orders (50)
    console.log('  Creating orders...');
    const statuses = ['pending', 'awaiting_payment', 'paid', 'processing', 'approved', 'completed', 'cancelled', 'refunded'] as const;
    const orderIds: string[] = [];
    const productSkus = Object.keys(productIds);

    for (let i = 1; i <= 50; i++) {
      const clientId = clientIds[i % clientIds.length];
      const employeeId = employeeIds[i % employeeIds.length];
      const status = statuses[i % statuses.length];
      const numItems = (i % 3) + 1;
      let subtotal = 0;
      const items: Array<{ productId: string; qty: number; unitPrice: number; total: number; name: string; sku: string }> = [];

      for (let j = 0; j < numItems; j++) {
        const productSku = productSkus[(i + j) % productSkus.length];
        const productId = productIds[productSku];
        const qty = (j % 2) + 1;
        const product = products.find(p => p.sku === productSku)!;
        const unitPrice = product.priceCents;
        const total = unitPrice * qty;
        subtotal += total;
        items.push({ productId, qty, unitPrice, total, name: product.name, sku: productSku });
      }

      const tax = Math.round(subtotal * 0.08);
      const shipping = items.some(x => products.find(p => p.sku === x.sku)?.type === 'product') ? 1500 : 0;
      const total = subtotal + tax + shipping;
      const orderId = `ord-${i.toString().padStart(4, '0')}`;
      orderIds.push(orderId);

      const paidAt = ['paid', 'processing', 'approved', 'completed'].includes(status) ? randomDaysAgo(30) : null;
      const shippedAt = status === 'completed' ? randomDaysAgo(10) : null;
      const deliveredAt = status === 'completed' ? randomDaysAgo(5) : null;
      const cancelledAt = ['cancelled', 'refunded'].includes(status) ? randomDaysAgo(30) : null;
      const refundedAt = status === 'refunded' ? randomDaysAgo(15) : null;

      await db.insert(schema.orders).values({
        id: orderId,
        orderNumber: `ORD-2026-${i.toString().padStart(4, '0')}`,
        clientId,
        assignedEmployeeId: employeeId,
        status,
        subtotalCents: subtotal,
        taxCents: tax,
        shippingCents: shipping,
        totalCents: total,
        currency: 'USD',
        billingAddress: JSON.stringify({ company: `Demo Company ${i % 30 + 1}`, email: `client${i % 30 + 1}@minza.demo` }),
        notes: status === 'cancelled' ? 'Customer requested cancellation' : null,
        paidAt,
        shippedAt,
        deliveredAt,
        cancelledAt,
        refundedAt,
        createdAt: now,
        updatedAt: now,
      });

      // Create order items
      for (const item of items) {
        await db.insert(schema.orderItems).values({
          id: `oi-${orderId}-${item.sku}`,
          orderId,
          productId: item.productId,
          productName: item.name,
          productSku: item.sku,
          quantity: item.qty,
          unitPriceCents: item.unitPrice,
          taxRate: 0.08,
          taxCents: Math.round(item.unitPrice * 0.08 * item.qty),
          totalCents: item.total,
          createdAt: now,
        });
      }

      // Create payment if paid
      if (['paid', 'processing', 'approved', 'completed'].includes(status) && paidAt) {
        await db.insert(schema.payments).values({
          id: `pay-${orderId}`,
          orderId,
          paymentMethod: 'stripe',
          paymentProviderId: `pi_${crypto.randomUUID()}`,
          amountCents: total,
          currency: 'USD',
          status: 'succeeded',
          processedAt: paidAt,
          createdAt: now,
        });
      }

      // Create invoice
      const invoiceStatus = ['paid', 'processing', 'approved', 'completed'].includes(status) ? 'paid' : 'sent';
      await db.insert(schema.invoices).values({
        id: `inv-${orderId}`,
        invoiceNumber: `INV-2026-${i.toString().padStart(4, '0')}`,
        orderId,
        clientId,
        status: invoiceStatus as any,
        subtotalCents: subtotal,
        taxCents: tax,
        totalCents: total,
        currency: 'USD',
        dueDate: new Date(Date.now() + 30 * 86400000),
        paidAt,
        sentAt: randomDaysAgo(5),
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`    Created ${orderIds.length} orders with items, payments, invoices`);

    // 11. Create API Keys for demo clients (first 10)
    console.log('  Creating API keys...');
    for (let i = 0; i < Math.min(clientIds.length, 10); i++) {
      const keyHash = await import('@minza/security').then(m => m.hashPassword(`api_key_secret_${i}_${crypto.randomUUID()}`));
      await db.insert(schema.apiKeys).values({
        id: crypto.randomUUID(),
        clientId: clientIds[i],
        name: `Demo API Key ${i + 1}`,
        keyPrefix: `minza_test_${crypto.randomUUID().slice(0, 8)}`,
        keyHash,
        scopes: JSON.stringify(['read:clients', 'read:orders', 'read:products']),
        rateLimitPerMinute: 60,
        rateLimitPerDay: 10000,
        createdBy: userIds.superadmin,
        createdAt: now,
      });
    }
    console.log('    Created demo API keys');

    // 12. Create Conversations & Messages
    console.log('  Creating conversations and messages...');
    for (let i = 0; i < 15; i++) {
      const clientUserId = demoClientIds[i];
      const agentId = supportIds[i % supportIds.length];
      const convId = `conv-${i + 1}`;
      await db.insert(schema.conversations).values({
        id: convId,
        type: 'support',
        subject: `Support Request #${i + 1}`,
        createdBy: clientUserId,
        createdAt: now,
        updatedAt: now,
      });

      await db.insert(schema.conversationParticipants).values({
        conversationId: convId,
        userId: clientUserId,
        role: 'member',
        joinedAt: now,
      });
      await db.insert(schema.conversationParticipants).values({
        conversationId: convId,
        userId: agentId,
        role: 'member',
        joinedAt: now,
      });

      await db.insert(schema.messages).values({
        id: `msg-${convId}-1`,
        conversationId: convId,
        senderId: clientUserId,
        content: 'Hello, I need help with my recent order.',
        contentType: 'text',
        createdAt: now,
      });
      await db.insert(schema.messages).values({
        id: `msg-${convId}-2`,
        conversationId: convId,
        senderId: agentId,
        content: "Hi! I'd be happy to help. What seems to be the issue?",
        contentType: 'text',
        createdAt: now,
      });
    }
    console.log('    Created support conversations');

    // 13. Create Learning Content (13 modules, 65 lessons, 13 quizzes, 130 questions)
    console.log('  Creating learning content...');
    const moduleData = [
      { slug: 'intro-ethical-hacking', title: 'Introduction to Ethical Hacking', category: 'ethical-hacking', difficulty: 'beginner' as const, hours: 4 },
      { slug: 'networking-fundamentals', title: 'Networking Fundamentals', category: 'networking', difficulty: 'beginner' as const, hours: 6 },
      { slug: 'linux-fundamentals', title: 'Linux Fundamentals', category: 'linux', difficulty: 'beginner' as const, hours: 5 },
      { slug: 'website-architecture', title: 'Website Architecture', category: 'web', difficulty: 'beginner' as const, hours: 3 },
      { slug: 'http-https', title: 'HTTP and HTTPS', category: 'web', difficulty: 'beginner' as const, hours: 3 },
      { slug: 'dns-fundamentals', title: 'DNS Fundamentals', category: 'networking', difficulty: 'beginner' as const, hours: 2 },
      { slug: 'authentication-security', title: 'Authentication & Authorization', category: 'web', difficulty: 'intermediate' as const, hours: 4 },
      { slug: 'api-security', title: 'API Security', category: 'web', difficulty: 'intermediate' as const, hours: 4 },
      { slug: 'sql-injection', title: 'SQL Injection', category: 'web', difficulty: 'intermediate' as const, hours: 4 },
      { slug: 'xss-attacks', title: 'Cross-Site Scripting (XSS)', category: 'web', difficulty: 'intermediate' as const, hours: 3 },
      { slug: 'password-security', title: 'Password Security', category: 'crypto', difficulty: 'beginner' as const, hours: 2 },
      { slug: 'vulnerability-assessment', title: 'Vulnerability Assessment', category: 'ethical-hacking', difficulty: 'advanced' as const, hours: 6 },
      { slug: 'incident-response', title: 'Incident Response', category: 'ethical-hacking', difficulty: 'advanced' as const, hours: 5 },
    ];

    for (let m = 0; m < moduleData.length; m++) {
      const mod = moduleData[m];
      const moduleId = `mod-${m + 1}`;
      await db.insert(schema.learningModules).values({
        id: moduleId,
        ...mod,
        isPublished: 1,
        isFree: 1,
        sortOrder: m + 1,
        createdAt: now,
        updatedAt: now,
      });

      // 5 lessons per module
      for (let l = 1; l <= 5; l++) {
        const lessonId = `${moduleId}-lesson-${l}`;
        await db.insert(schema.lessons).values({
          id: lessonId,
          moduleId,
          slug: `lesson-${l}`,
          title: `Lesson ${l}: ${mod.title} - Part ${l}`,
          description: `Part ${l} of ${mod.title}`,
          content: `# Lesson ${l}\n\nThis lesson covers...\n\n## Key Concepts\n- Concept 1\n- Concept 2\n\n## Hands-on Exercise\nTry this in the lab.`,
          contentType: 'markdown',
          sortOrder: l,
          isPublished: 1,
          isFreePreview: l === 1 ? 1 : 0,
          estimatedMinutes: 30,
          createdAt: now,
          updatedAt: now,
        });
      }

      // 1 quiz per module
      const quizId = `${moduleId}-quiz`;
      await db.insert(schema.quizzes).values({
        id: quizId,
        moduleId,
        title: `${mod.title} - Knowledge Check`,
        description: `Test your understanding of ${mod.title}`,
        passingScore: 70,
        timeLimitMinutes: 20,
        maxAttempts: 3,
        shuffleQuestions: 1,
        showCorrectAnswers: 1,
        isPublished: 1,
        createdAt: now,
        updatedAt: now,
      });

      // 10 questions per quiz
      for (let q = 1; q <= 10; q++) {
        await db.insert(schema.quizQuestions).values({
          id: `${quizId}-q${q}`,
          quizId,
          type: q % 3 === 0 ? 'multiple_choice' : q % 2 === 0 ? 'true_false' : 'single_choice' as any,
          question: `Question ${q} about ${mod.title}?`,
          explanation: `Explanation for question ${q}`,
          options: JSON.stringify(['Option A', 'Option B', 'Option C', 'Option D']),
          correctAnswer: JSON.stringify(q % 4),
          points: 1,
          sortOrder: q,
          createdAt: now,
        });
      }
    }
    console.log('    Created 13 modules, 65 lessons, 13 quizzes, 130 questions');

    // 14. Create Notifications
    console.log('  Creating notifications...');
    for (let i = 0; i < 10; i++) {
      const userId = demoClientIds[i];
      await db.insert(schema.notifications).values({
        id: crypto.randomUUID(),
        userId,
        type: 'welcome',
        title: 'Welcome to MINZA!',
        body: 'Your demo account is ready. Explore the platform.',
        actionUrl: '/app/dashboard',
        actionLabel: 'Go to Dashboard',
        isRead: 0,
        createdAt: now,
      });
    }
    console.log('    Created demo notifications');

    // 15. Create Audit Logs
    console.log('  Creating audit logs...');
    const actionsList = ['user.created', 'client.created', 'order.created', 'product.created', 'api_key.created'];
    const resourceTypes = ['user', 'client', 'order', 'product', 'api_key'];
    for (let i = 0; i < 50; i++) {
      await db.insert(schema.auditLogs).values({
        id: crypto.randomUUID(),
        actorId: userIds.superadmin,
        actorType: 'user',
        action: actionsList[i % 5],
        resourceType: resourceTypes[i % 5],
        resourceId: `res-${i}`,
        newValues: JSON.stringify({ demo: true }),
        ipAddress: '127.0.0.1',
        userAgent: 'MINZA Demo Seeder',
        metadata: JSON.stringify({ seeded: true }),
        createdAt: now,
      });
    }
    console.log('    Created audit log entries');

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📋 Demo Accounts (password: Demo123!):');
    console.log('   Super Admin: superadmin@minza.demo');
    console.log('   Admins: admin1@minza.demo, admin2@minza.demo');
    console.log('   Managers: manager1@minza.demo, manager2@minza.demo, manager3@minza.demo');
    console.log('   Support: support1@minza.demo ... support5@minza.demo');
    console.log('   Demo Clients: client1@minza.demo ... client30@minza.demo');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

seed().catch(() => process.exit(1));