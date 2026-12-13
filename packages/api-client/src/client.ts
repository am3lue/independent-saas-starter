// Client-side only configuration. Never read server secrets (process.env) here:
// this module runs in the browser. Requests go through the Vite dev proxy /api
// in development and through VITE_API_URL when it is provided at build time.
const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
const API_BASE = viteEnv.VITE_API_URL || '/api';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: { code: string; message: string; details?: Record<string, unknown>; statusCode: number } }> {
  const url = `${API_BASE}${endpoint}`;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add auth token if available
  const accessToken = getAccessToken();
  if (accessToken) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.error?.message || 'An error occurred',
      response.status,
      data.error?.code || 'UNKNOWN_ERROR',
      data.error?.details
    );
  }

  return data;
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

export function hasAccessToken(): boolean {
  return !!getAccessToken();
}

function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('access_token', token);
}

function clearAccessToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('access_token');
}

export const api = {
  // Auth
  auth: {
    register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
      fetchApi('/v1/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    
    login: async (data: { email: string; password: string; rememberMe?: boolean }) => {
      const response = await fetchApi<{ accessToken: string; refreshToken?: string }>(
        '/v1/auth/login',
        { method: 'POST', body: JSON.stringify(data) }
      );
      const accessToken = (response as unknown as { accessToken?: string }).accessToken;
      if (accessToken) setAccessToken(accessToken);
      return response;
    },

    logout: async () => {
      try {
        return await fetchApi('/v1/auth/logout', { method: 'POST' });
      } finally {
        clearAccessToken();
      }
    },

    refresh: async () => {
      const response = await fetchApi<{ accessToken: string }>('/v1/auth/refresh', { method: 'POST' });
      const accessToken = (response as unknown as { accessToken?: string }).accessToken;
      if (accessToken) setAccessToken(accessToken);
      return response;
    },
    
    forgotPassword: (email: string) =>
      fetchApi('/v1/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    
    resetPassword: (token: string, password: string) =>
      fetchApi('/v1/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
    
    verifyEmail: (token: string) =>
      fetchApi('/v1/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
    
    resendVerification: (email: string) =>
      fetchApi('/v1/auth/verify-email/resend', { method: 'POST', body: JSON.stringify({ email }) }),
    
    me: () =>
      fetchApi<{ user: User; roles: string[]; permissions: string[] }>('/v1/auth/me'),
    
    updateProfile: (data: Partial<User>) =>
      fetchApi('/v1/auth/me', { method: 'PUT', body: JSON.stringify(data) }),
    
    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      fetchApi('/v1/auth/password', { method: 'PUT', body: JSON.stringify(data) }),
    
    enable2FA: () =>
      fetchApi<{ secret: string; qrCode: string }>('/v1/auth/2fa/enable', { method: 'POST' }),
    
    verify2FA: (token: string) =>
      fetchApi('/v1/auth/2fa/verify', { method: 'POST', body: JSON.stringify({ token }) }),
    
    disable2FA: (token: string) =>
      fetchApi('/v1/auth/2fa/disable', { method: 'POST', body: JSON.stringify({ token }) }),
    
    getSessions: () =>
      fetchApi<Session[]>('/v1/auth/sessions'),
    
    revokeSession: (sessionId: string) =>
      fetchApi(`/v1/auth/sessions/${sessionId}`, { method: 'DELETE' }),
    
    revokeAllSessions: () =>
      fetchApi('/v1/auth/sessions', { method: 'DELETE' }),
  },

  // Users (Admin)
  users: {
    list: (params?: { page?: number; limit?: number; search?: string; status?: string; role?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) searchParams.set(key, String(value));
        });
      }
      return fetchApi<PaginatedResponse<User>>(`/v1/users?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<User>(`/v1/users/${id}`),
    
    create: (data: CreateUserData) =>
      fetchApi<User>('/v1/users', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<User>) =>
      fetchApi<User>(`/v1/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/users/${id}`, { method: 'DELETE' }),
    
    activate: (id: string) =>
      fetchApi(`/v1/users/${id}/activate`, { method: 'POST' }),
    
    suspend: (id: string) =>
      fetchApi(`/v1/users/${id}/suspend`, { method: 'POST' }),
    
    getRoles: (userId: string) =>
      fetchApi<Role[]>(`/v1/users/${userId}/roles`),
    
    assignRole: (userId: string, roleId: string) =>
      fetchApi(`/v1/users/${userId}/roles`, { method: 'POST', body: JSON.stringify({ roleId }) }),
    
    removeRole: (userId: string, roleId: string) =>
      fetchApi(`/v1/users/${userId}/roles/${roleId}`, { method: 'DELETE' }),
  },

  // Employees (Admin)
  employees: {
    list: () =>
      fetchApi<unknown[]>(`/v1/employees`),

    get: (id: string) =>
      fetchApi<unknown>(`/v1/employees/${id}`),
  },

  // Invoices (Admin read)
  invoices: {
    list: (params?: { status?: string; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<Invoice[]>(`/v1/invoices?${searchParams}`);
    },
  },

  // Roles & Permissions
  roles: {
    list: () =>
      fetchApi<Role[]>('/v1/roles'),
    
    get: (id: string) =>
      fetchApi<Role>(`/v1/roles/${id}`),
    
    create: (data: { name: string; displayName: string; description?: string }) =>
      fetchApi<Role>('/v1/roles', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Role>) =>
      fetchApi<Role>(`/v1/roles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/roles/${id}`, { method: 'DELETE' }),
  },

  permissions: {
    list: () =>
      fetchApi<Permission[]>('/v1/permissions'),
  },

  // Clients
  clients: {
    list: (params?: { page?: number; limit?: number; search?: string; status?: string; managerId?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) searchParams.set(key, String(value));
        });
      }
      return fetchApi<PaginatedResponse<Client>>(`/v1/clients?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<Client>(`/v1/clients/${id}`),
    
    create: (data: CreateClientData) =>
      fetchApi<Client>('/v1/clients', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Client>) =>
      fetchApi<Client>(`/v1/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/clients/${id}`, { method: 'DELETE' }),
    
    activate: (id: string) =>
      fetchApi(`/v1/clients/${id}/activate`, { method: 'POST' }),
    
    suspend: (id: string) =>
      fetchApi(`/v1/clients/${id}/suspend`, { method: 'POST' }),
    
    getOrders: (clientId: string, params?: { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Order>>(`/v1/clients/${clientId}/orders?${searchParams}`);
    },
    
    getApiKeys: (clientId: string) =>
      fetchApi<ApiKey[]>(`/v1/clients/${clientId}/api-keys`),
    
    getMessages: (clientId: string) =>
      fetchApi<Conversation[]>(`/v1/clients/${clientId}/messages`),
    
    getTickets: (clientId: string) =>
      fetchApi<SupportTicket[]>(`/v1/clients/${clientId}/tickets`),
    
    export: (params?: { format?: 'csv' | 'xlsx' }) =>
      fetchApi<Blob>(`/v1/clients/export?${new URLSearchParams(params as any)}`),
  },

  // Categories
  categories: {
    list: () =>
      fetchApi<Category[]>('/v1/categories'),
    
    get: (id: string) =>
      fetchApi<Category>(`/v1/categories/${id}`),
    
    create: (data: { name: string; slug: string; description?: string; parentId?: string }) =>
      fetchApi<Category>('/v1/categories', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Category>) =>
      fetchApi<Category>(`/v1/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/categories/${id}`, { method: 'DELETE' }),
  },

  // Products
  products: {
    list: (params?: { page?: number; limit?: number; search?: string; categoryId?: string; type?: string; status?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Product>>(`/v1/products?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<Product>(`/v1/products/${id}`),
    
    create: (data: CreateProductData) =>
      fetchApi<Product>('/v1/products', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Product>) =>
      fetchApi<Product>(`/v1/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/products/${id}`, { method: 'DELETE' }),
    
    getInventory: (id: string) =>
      fetchApi<{ quantity: number; lowStock: boolean }>(`/v1/products/${id}/inventory`),
  },

  // Orders
  orders: {
    list: (params?: { page?: number; limit?: number; status?: string; clientId?: string; employeeId?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Order>>(`/v1/orders?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<Order>(`/v1/orders/${id}`),
    
    create: (data: CreateOrderData) =>
      fetchApi<Order>('/v1/orders', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Order>) =>
      fetchApi<Order>(`/v1/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    updateStatus: (id: string, status: OrderStatus) =>
      fetchApi<Order>(`/v1/orders/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),
    
    assign: (id: string, employeeId: string) =>
      fetchApi<Order>(`/v1/orders/${id}/assign`, { method: 'POST', body: JSON.stringify({ employeeId }) }),
    
    approve: (id: string) =>
      fetchApi<Order>(`/v1/orders/${id}/approve`, { method: 'POST' }),
    
    cancel: (id: string, reason?: string) =>
      fetchApi<Order>(`/v1/orders/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
    
    refund: (id: string, amount?: number) =>
      fetchApi<Order>(`/v1/orders/${id}/refund`, { method: 'POST', body: JSON.stringify({ amount }) }),
    
    getInvoice: (id: string) =>
      fetchApi<Invoice>(`/v1/orders/${id}/invoice`),
    
    sendInvoice: (id: string) =>
      fetchApi(`/v1/orders/${id}/invoice/send`, { method: 'POST' }),
  },

  // Payments
  payments: {
    createIntent: (orderId: string, paymentMethod: string) =>
      fetchApi<{ clientSecret: string }>('/v1/payments/intent', { method: 'POST', body: JSON.stringify({ orderId, paymentMethod }) }),
    
    webhook: (payload: unknown, signature: string) =>
      fetchApi('/v1/payments/webhook', { method: 'POST', body: JSON.stringify(payload), headers: { 'stripe-signature': signature } }),
    
    get: (id: string) =>
      fetchApi<Payment>(`/v1/payments/${id}`),
  },

  // API Keys
  apiKeys: {
    list: () =>
      fetchApi<ApiKey[]>('/v1/api-keys'),
    
    get: (id: string) =>
      fetchApi<ApiKey>(`/v1/api-keys/${id}`),
    
    create: (data: CreateApiKeyData) =>
      fetchApi<ApiKey & { secret: string }>('/v1/api-keys', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<ApiKey>) =>
      fetchApi<ApiKey>(`/v1/api-keys/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    rotate: (id: string) =>
      fetchApi<ApiKey & { secret: string }>(`/v1/api-keys/${id}/rotate`, { method: 'POST' }),
    
    revoke: (id: string, reason?: string) =>
      fetchApi(`/v1/api-keys/${id}/revoke`, { method: 'POST', body: JSON.stringify({ reason }) }),
    
    getUsage: (id: string, params?: { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<ApiUsage>>(`/v1/api-keys/${id}/usage?${searchParams}`);
    },
    
    getStats: () =>
      fetchApi<{ totalKeys: number; activeKeys: number; totalRequests: number; errors: number }>('/v1/api-keys/stats'),
  },

  // Conversations & Messages
  conversations: {
    list: (params?: { page?: number; limit?: number; type?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Conversation>>(`/v1/conversations?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<Conversation>(`/v1/conversations/${id}`),
    
    create: (data: CreateConversationData) =>
      fetchApi<Conversation>('/v1/conversations', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<Conversation>) =>
      fetchApi<Conversation>(`/v1/conversations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/conversations/${id}`, { method: 'DELETE' }),
    
    getMessages: (conversationId: string, params?: { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Message>>(`/v1/conversations/${conversationId}/messages?${searchParams}`);
    },
    
    sendMessage: (conversationId: string, data: SendMessageData) =>
      fetchApi<Message>(`/v1/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify(data) }),
  },

  messages: {
    update: (id: string, data: { content: string }) =>
      fetchApi<Message>(`/v1/messages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    delete: (id: string) =>
      fetchApi(`/v1/messages/${id}`, { method: 'DELETE' }),
    
    markRead: (id: string) =>
      fetchApi(`/v1/messages/${id}/read`, { method: 'POST' }),
  },

  // Notifications
  notifications: {
    list: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<Notification>>(`/v1/notifications?${searchParams}`);
    },
    
    markRead: (id: string) =>
      fetchApi(`/v1/notifications/${id}/read`, { method: 'PUT' }),
    
    markAllRead: () =>
      fetchApi(`/v1/notifications/read-all`, { method: 'PUT' }),
  },

  // CTF
  ctf: {
    getChallenges: () =>
      fetchApi<{ success: boolean; data?: CtfChallenge[] }>('/v1/ctf/challenges'),

    submitFlag: (challengeId: string, flag: string) =>
      fetchApi<CtfSubmitResult>(
        `/v1/ctf/challenges/${challengeId}/submit`,
        { method: 'POST', body: JSON.stringify({ flag }) },
      ),

    getSolves: () =>
      fetchApi<{ success: boolean; data?: CtfSolve[] }>('/v1/ctf/solves'),

    getStats: () =>
      fetchApi<CtfStats>('/v1/ctf/stats'),

    getLeaderboard: () =>
      fetchApi<{ success: boolean; data?: CtfLeaderboardEntry[] }>('/v1/ctf/leaderboard'),

    getRecent: () =>
      fetchApi<{ success: boolean; data?: CtfSolve[] }>('/v1/ctf/recent'),
  },

  // Email
  email: {
    send: (data: { to: string; template: string; data: Record<string, unknown> }) =>
      fetchApi('/v1/email/send', { method: 'POST', body: JSON.stringify(data) }),
    
    getTemplates: () =>
      fetchApi<EmailTemplate[]>('/v1/email/templates'),
    
    createTemplate: (data: { name: string; subject: string; html: string; text: string }) =>
      fetchApi<EmailTemplate>('/v1/email/templates', { method: 'POST', body: JSON.stringify(data) }),
    
    updateTemplate: (id: string, data: Partial<EmailTemplate>) =>
      fetchApi<EmailTemplate>(`/v1/email/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    getLogs: (params?: { page?: number; limit?: number; status?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<EmailLog>>(`/v1/email/logs?${searchParams}`);
    },
  },

  // Support Tickets
  tickets: {
    list: (params?: { page?: number; limit?: number; status?: string; clientId?: string; agentId?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<SupportTicket>>(`/v1/tickets?${searchParams}`);
    },
    
    get: (id: string) =>
      fetchApi<SupportTicket>(`/v1/tickets/${id}`),
    
    create: (data: CreateTicketData) =>
      fetchApi<SupportTicket>('/v1/tickets', { method: 'POST', body: JSON.stringify(data) }),
    
    update: (id: string, data: Partial<SupportTicket>) =>
      fetchApi<SupportTicket>(`/v1/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    
    assign: (id: string, agentId: string) =>
      fetchApi<SupportTicket>(`/v1/tickets/${id}/assign`, { method: 'POST', body: JSON.stringify({ agentId }) }),
    
    updateStatus: (id: string, status: TicketStatus) =>
      fetchApi<SupportTicket>(`/v1/tickets/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) }),
    
    addMessage: (id: string, data: { content: string; isInternal?: boolean }) =>
      fetchApi(`/v1/tickets/${id}/messages`, { method: 'POST', body: JSON.stringify(data) }),
  },

  // Dashboard & Analytics
  dashboard: {
    getStats: () =>
      fetchApi<DashboardStats>('/v1/dashboard/stats'),
    
    getSalesChart: (params?: { period?: 'day' | 'week' | 'month' | 'year' }) =>
      fetchApi<TimeSeriesPoint[]>(`/v1/dashboard/charts/sales?${new URLSearchParams(params as any)}`),
    
    getOrdersChart: (params?: { period?: 'day' | 'week' | 'month' | 'year' }) =>
      fetchApi<TimeSeriesPoint[]>(`/v1/dashboard/charts/orders?${new URLSearchParams(params as any)}`),
    
    getClientsChart: (params?: { period?: 'day' | 'week' | 'month' | 'year' }) =>
      fetchApi<TimeSeriesPoint[]>(`/v1/dashboard/charts/clients?${new URLSearchParams(params as any)}`),
    
    getProductsChart: () =>
      fetchApi<ChartDataPoint[]>('/v1/dashboard/charts/products'),
    
    getEmployeesChart: () =>
      fetchApi<ChartDataPoint[]>('/v1/dashboard/charts/employees'),
    
    getApiUsageChart: (params?: { period?: 'day' | 'week' | 'month' }) =>
      fetchApi<TimeSeriesPoint[]>(`/v1/dashboard/charts/api-usage?${new URLSearchParams(params as any)}`),
    
    getRecentActivity: (limit?: number) =>
      fetchApi<Activity[]>(`/v1/dashboard/activities?${new URLSearchParams({ limit: String(limit || 10) })}`),
  },

  // Audit & System
  auditLogs: {
    list: (params?: { page?: number; limit?: number; actorId?: string; resourceType?: string; action?: string }) => {
      const searchParams = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && searchParams.set(k, String(v)));
      return fetchApi<PaginatedResponse<AuditLog>>(`/v1/audit-logs?${searchParams}`);
    },
  },

  health: () =>
    fetchApi<{ status: string; version: string; timestamp: string }>('/v1/health'),
  
  version: () =>
    fetchApi<{ version: string; build: string }>('/v1/version'),
};

// Types (re-exported from shared)
import type {
  User,
  Role,
  Permission,
  Client,
  Category,
  Product,
  Order,
  OrderStatus,
  Payment,
  Invoice,
  ApiKey,
  ApiUsage,
  Conversation,
  Message,
  Notification,
  EmailTemplate,
  EmailLog,
  SupportTicket,
  TicketStatus,
  DashboardStats,
  TimeSeriesPoint,
  ChartDataPoint,
  Activity,
  AuditLog,
  PaginatedResponse,
  CreateUserData,
  CreateClientData,
  CreateProductData,
  CreateOrderData,
  CreateApiKeyData,
  CreateConversationData,
  SendMessageData,
  CreateTicketData,
  Session,
  CtfChallenge,
  CtfSolve,
  CtfSubmitResult,
  CtfStats,
  CtfLeaderboardEntry,
} from '@minza/shared';