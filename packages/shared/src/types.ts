export type RoleName = 
  | 'super_admin' 
  | 'admin' 
  | 'manager' 
  | 'support_agent' 
  | 'client' 
  | 'demo_client';

export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage';
export type PermissionResource = 
  | 'users' 
  | 'roles' 
  | 'clients' 
  | 'employees' 
  | 'products' 
  | 'categories' 
  | 'orders' 
  | 'invoices' 
  | 'payments' 
  | 'api_keys' 
  | 'conversations' 
  | 'messages' 
  | 'notifications' 
  | 'email' 
  | 'tickets' 
  | 'learning' 
  | 'audit_logs' 
  | 'settings' 
  | 'analytics';

export type UserStatus = 'active' | 'suspended' | 'pending' | 'deleted';
export type ClientStatus = 'active' | 'suspended' | 'pending' | 'archived';
export type EmployeeStatus = 'active' | 'inactive' | 'terminated';
export type OrderStatus = 'pending' | 'awaiting_payment' | 'paid' | 'processing' | 'approved' | 'completed' | 'cancelled' | 'refunded' | 'partially_refunded';
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded' | 'partially_refunded';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
export type ProductStatus = 'draft' | 'active' | 'archived' | 'discontinued';
export type ProductType = 'product' | 'service' | 'digital' | 'subscription';
export type ConversationType = 'direct' | 'group' | 'support' | 'announcement';
export type MessageContentType = 'text' | 'html' | 'markdown' | 'system';
export type NotificationType = 'message' | 'order' | 'ticket' | 'system' | 'security' | 'welcome' | 'learning';
export type TicketStatus = 'open' | 'in_progress' | 'waiting_client' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type EmailStatus = 'queued' | 'sent' | 'delivered' | 'bounced' | 'failed' | 'opened' | 'clicked';
export type LearningDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type LessonContentType = 'markdown' | 'html';
export type QuizQuestionType = 'single_choice' | 'multiple_choice' | 'true_false' | 'fill_blank' | 'code';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed' | 'failed';
export type SessionType = 'access' | 'refresh';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  statusCode: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: Record<string, unknown>;
}

export interface JWTClaims {
  sub: string;
  email: string;
  roles: RoleName[];
  permissions: string[];
  sessionId: string;
  type: SessionType;
  iat: number;
  exp: number;
  jti: string;
}

export interface ApiKeyClaims {
  keyId: string;
  clientId: string;
  scopes: string[];
  rateLimit: { perMinute: number; perDay: number };
}

export interface FileUpload {
  filename: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface TableColumn<T = unknown> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => React.ReactNode;
  className?: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  metadata?: Record<string, unknown>;
}

export interface TimeSeriesPoint {
  timestamp: string | Date;
  value: number;
  label?: string;
}

export interface DashboardStat {
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: string;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
}