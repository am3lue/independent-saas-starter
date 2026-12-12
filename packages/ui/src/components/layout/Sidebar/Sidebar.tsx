'use client';

import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@minza/shared';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Package,
  ShoppingCart,
  CreditCard,
  Key,
  MessageSquare,
  Ticket,
  User,
  Settings,
  GraduationCap,
  BookOpen,
  Shield,
  BarChart3,
  Building2,
  UserCog,
  Mail,
  FileText,
  Activity,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  isAdmin: boolean;
  onToggle?: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
  { name: 'Clients', href: '/app/clients', icon: Users, roles: ['super_admin', 'admin', 'manager'] },
  { name: 'Products', href: '/app/products', icon: Package },
  { name: 'Orders', href: '/app/orders', icon: ShoppingCart },
  { name: 'API Keys', href: '/app/api-keys', icon: Key },
  { name: 'Messages', href: '/app/messages', icon: MessageSquare },
  { name: 'Tickets', href: '/app/tickets', icon: Ticket },
  { name: 'Learning', href: '/app/learning', icon: GraduationCap },
  { name: 'Profile', href: '/app/profile', icon: User },
  { name: 'Settings', href: '/app/settings', icon: Settings },
];

const adminNavigation = [
  { name: 'Admin Dashboard', href: '/admin/dashboard', icon: BarChart3 },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Roles', href: '/admin/roles', icon: Shield },
  { name: 'Employees', href: '/admin/employees', icon: UserCog },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Building2 },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Invoices', href: '/admin/invoices', icon: FileText },
  { name: 'API Keys', href: '/admin/api-keys', icon: Key },
  { name: 'API Usage', href: '/admin/api-keys/usage', icon: Activity },
  { name: 'Tickets', href: '/admin/tickets', icon: Ticket },
  { name: 'Email', href: '/admin/email', icon: Mail },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
  { name: 'Demo Data', href: '/admin/demo', icon: Database },
];

function Database({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

export function Sidebar({ isAdmin, onToggle }: SidebarProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  
  const items = isAdmin ? adminNavigation : navigation;
  
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
      aria-label="Main navigation"
    >
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className={cn('flex h-16 items-center justify-between px-4 border-b', collapsed && 'justify-center')}>
          {!collapsed && (
            <NavLink to={isAdmin ? '/admin/dashboard' : '/app/dashboard'} className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl text-foreground">MINZA</span>
            </NavLink>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn('p-2 rounded-md hover:bg-accent transition-colors', collapsed && 'mx-auto')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label="Navigation">
          {items.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground',
                  collapsed && 'justify-center px-2'
                )
              }
              title={collapsed ? item.name : undefined}
              aria-current={location.pathname === item.href ? 'page' : undefined}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>
        
        {/* Footer */}
        <div className={cn('p-4 border-t', collapsed && 'hidden')}>
          <div className="text-xs text-muted-foreground text-center">
            MINZA v1.0.0
          </div>
        </div>
      </div>
    </aside>
  );
}