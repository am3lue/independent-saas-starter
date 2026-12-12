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
  Database,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useState, useEffect } from 'react';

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

export function Sidebar({ isAdmin, onToggle }: SidebarProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const items = isAdmin ? adminNavigation : navigation;

  // Close mobile sidebar on navigation
  useEffect(() => {
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }, [location.pathname, mobileOpen]);

  // Handle keyboard navigation for collapse button
  const handleCollapseKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setCollapsed(!collapsed);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r bg-card transition-all duration-300 ease-out',
          'lg:translate-x-0',
          collapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
        aria-label="Main navigation"
        role="navigation"
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className={cn('flex h-16 items-center justify-between px-4 border-b', collapsed && 'justify-center')}>
            {!collapsed && (
              <NavLink to={isAdmin ? '/admin/dashboard' : '/app/dashboard'} className="flex items-center gap-2" aria-label="MINZA Dashboard">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center" aria-hidden="true">
                  <Shield className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-xl text-foreground truncate">MINZA</span>
              </NavLink>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              onKeyDown={handleCollapseKeyDown}
              className={cn(
                'p-2 rounded-md hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                collapsed && 'mx-auto'
              )}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              aria-controls="sidebar-nav"
            >
              {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
          </div>
          
          {/* Navigation */}
          <nav 
            id="sidebar-nav"
            className="flex-1 overflow-y-auto p-4 space-y-1" 
            aria-label={isAdmin ? 'Admin navigation' : 'Application navigation'}
          >
            {items.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive: active }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      'hover:bg-accent hover:text-accent-foreground',
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground',
                      collapsed && 'justify-center px-2',
                      mobileOpen && !collapsed && 'lg:justify-start lg:px-3'
                    )
                  }
                  title={collapsed ? item.name : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </NavLink>
              );
            })}
          </nav>
          
          {/* Footer */}
          <div className={cn('p-4 border-t', collapsed && 'hidden', mobileOpen && 'lg:hidden')}>
            <div className="text-xs text-muted-foreground text-center">
              MINZA v1.0.0
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile menu button - rendered by Header, but we provide the state */}
      {/* The Header component handles the mobile menu toggle */}
    </>
  );
}

// Mobile menu button component for use in Header
export function MobileMenuButton({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 rounded-md hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls="sidebar-nav"
    >
      {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </button>
  );
}