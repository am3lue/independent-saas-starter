import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@minza/auth';
import { Sidebar } from '@minza/ui/components/layout/Sidebar';
import { Header } from '@minza/ui/components/layout/Header';
import { LoadingState } from '@minza/ui/components/feedback/LoadingState';
import { queryClient } from './lib/query-client';

// Lazy load route components
const Landing = lazy(() => import('./pages/Landing').then(m => ({ default: m.Landing })));
const Login = lazy(() => import('./pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/auth/Register').then(m => ({ default: m.Register })));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword').then(m => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword').then(m => ({ default: m.ResetPassword })));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail').then(m => ({ default: m.VerifyEmail })));

const Dashboard = lazy(() => import('./pages/app/Dashboard').then(m => ({ default: m.Dashboard })));
const Clients = lazy(() => import('./pages/app/Clients').then(m => ({ default: m.Clients })));
const ClientDetail = lazy(() => import('./pages/app/ClientDetail').then(m => ({ default: m.ClientDetail })));
const Products = lazy(() => import('./pages/app/Products').then(m => ({ default: m.Products })));
const ProductDetail = lazy(() => import('./pages/app/ProductDetail').then(m => ({ default: m.ProductDetail })));
const Cart = lazy(() => import('./pages/app/Cart').then(m => ({ default: m.Cart })));
const Checkout = lazy(() => import('./pages/app/Checkout').then(m => ({ default: m.Checkout })));
const Orders = lazy(() => import('./pages/app/Orders').then(m => ({ default: m.Orders })));
const OrderDetail = lazy(() => import('./pages/app/OrderDetail').then(m => ({ default: m.OrderDetail })));
const ApiKeys = lazy(() => import('./pages/app/ApiKeys').then(m => ({ default: m.ApiKeys })));
const Messages = lazy(() => import('./pages/app/Messages').then(m => ({ default: m.Messages })));
const Conversation = lazy(() => import('./pages/app/Conversation').then(m => ({ default: m.Conversation })));
const Tickets = lazy(() => import('./pages/app/Tickets').then(m => ({ default: m.Tickets })));
const TicketDetail = lazy(() => import('./pages/app/TicketDetail').then(m => ({ default: m.TicketDetail })));
const Profile = lazy(() => import('./pages/app/Profile').then(m => ({ default: m.Profile })));
const Settings = lazy(() => import('./pages/app/Settings').then(m => ({ default: m.Settings })));
const Learning = lazy(() => import('./pages/app/Learning').then(m => ({ default: m.Learning })));
const ModuleOverview = lazy(() => import('./pages/app/ModuleOverview').then(m => ({ default: m.ModuleOverview })));
const LessonView = lazy(() => import('./pages/app/LessonView').then(m => ({ default: m.LessonView })));
const QuizAttempt = lazy(() => import('./pages/app/QuizAttempt').then(m => ({ default: m.QuizAttempt })));

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard').then(m => ({ default: m.AdminDashboard })));
const AdminUsers = lazy(() => import('./pages/admin/Users').then(m => ({ default: m.AdminUsers })));
const AdminUserDetail = lazy(() => import('./pages/admin/UserDetail').then(m => ({ default: m.UserDetail })));
const AdminRoles = lazy(() => import('./pages/admin/Roles').then(m => ({ default: m.AdminRoles })));
const AdminEmployees = lazy(() => import('./pages/admin/Employees').then(m => ({ default: m.AdminEmployees })));
const AdminEmployeeDetail = lazy(() => import('./pages/admin/EmployeeDetail').then(m => ({ default: m.EmployeeDetail })));
const AdminProducts = lazy(() => import('./pages/admin/Products').then(m => ({ default: m.AdminProducts })));
const AdminCategories = lazy(() => import('./pages/admin/Categories').then(m => ({ default: m.AdminCategories })));
const AdminOrders = lazy(() => import('./pages/admin/Orders').then(m => ({ default: m.AdminOrders })));
const AdminOrderDetail = lazy(() => import('./pages/admin/OrderDetail').then(m => ({ default: m.OrderDetail })));
const AdminInvoices = lazy(() => import('./pages/admin/Invoices').then(m => ({ default: m.AdminInvoices })));
const AdminApiKeys = lazy(() => import('./pages/admin/ApiKeys').then(m => ({ default: m.AdminApiKeys })));
const AdminApiUsage = lazy(() => import('./pages/admin/ApiUsage').then(m => ({ default: m.AdminApiUsage })));
const AdminTickets = lazy(() => import('./pages/admin/Tickets').then(m => ({ default: m.AdminTickets })));
const AdminEmail = lazy(() => import('./pages/admin/Email').then(m => ({ default: m.AdminEmail })));
const AdminAuditLogs = lazy(() => import('./pages/admin/AuditLogs').then(m => ({ default: m.AdminAuditLogs })));
const AdminSettings = lazy(() => import('./pages/admin/Settings').then(m => ({ default: m.AdminSettings })));
const AdminDemo = lazy(() => import('./pages/admin/Demo').then(m => ({ default: m.AdminDemo })));

function PrivateRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, roles, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.some(role => roles.includes(role))) {
    return <Navigate to="/app/dashboard" replace />;
  }
  
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingState fullScreen />;
  }
  
  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }
  
  return <>{children}</>;
}

function AppShell({ children }: { children: React.ReactNode }) {
  const { roles } = useAuth();
  const isAdmin = roles.some(r => ['super_admin', 'admin'].includes(r));
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isAdmin={isAdmin} />
        <main 
          id="main-content" 
          className="flex-1 min-w-0 lg:ml-64 overflow-y-auto"
          tabIndex={-1}
        >
          <div className="p-4 md:p-6 lg:p-8 animate-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />
        <Route path="/verify-email/:token" element={<PublicRoute><VerifyEmail /></PublicRoute>} />
        
        {/* Authenticated app routes */}
        <Route path="/app/*" element={
          <PrivateRoute>
            <AppShell>
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="clients" element={<Clients />} />
                <Route path="clients/:id" element={<ClientDetail />} />
                <Route path="products" element={<Products />} />
                <Route path="products/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="orders" element={<Orders />} />
                <Route path="orders/:id" element={<OrderDetail />} />
                <Route path="api-keys" element={<ApiKeys />} />
                <Route path="messages" element={<Messages />} />
                <Route path="messages/:conversationId" element={<Conversation />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="tickets/:id" element={<TicketDetail />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
                <Route path="settings/security" element={<Settings />} />
                <Route path="learning" element={<Learning />} />
                <Route path="learning/modules" element={<Learning />} />
                <Route path="learning/modules/:id" element={<ModuleOverview />} />
                <Route path="learning/modules/:id/lessons/:lessonId" element={<LessonView />} />
                <Route path="learning/quizzes/:id" element={<QuizAttempt />} />
              </Routes>
            </AppShell>
          </PrivateRoute>
        } />
        
        {/* Admin routes */}
        <Route path="/admin/*" element={
          <PrivateRoute allowedRoles={['super_admin', 'admin']}>
            <AppShell>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="users/:id" element={<AdminUserDetail />} />
                <Route path="roles" element={<AdminRoles />} />
                <Route path="employees" element={<AdminEmployees />} />
                <Route path="employees/:id" element={<AdminEmployeeDetail />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="orders/:id" element={<AdminOrderDetail />} />
                <Route path="invoices" element={<AdminInvoices />} />
                <Route path="api-keys" element={<AdminApiKeys />} />
                <Route path="api-keys/usage" element={<AdminApiUsage />} />
                <Route path="tickets" element={<AdminTickets />} />
                <Route path="email" element={<AdminEmail />} />
                <Route path="audit-logs" element={<AdminAuditLogs />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="demo" element={<AdminDemo />} />
              </Routes>
            </AppShell>
          </PrivateRoute>
        } />
        
        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<LoadingState fullScreen />}>
        <AppRoutes />
      </Suspense>
    </QueryClientProvider>
  );
}