'use client';

import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@minza/shared';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Key,
  MessageSquare,
  Ticket,
  User,
  Settings,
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
  X,
  Terminal,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface SidebarProps {
  isAdmin: boolean;
  onToggle?: () => void;
  /** Controlled mobile drawer state (matches the header menu button). */
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const clientNavigation: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Workspace',
    items: [
      { name: 'Clients', href: '/app/clients', icon: Users },
      { name: 'Products', href: '/app/products', icon: Package },
      { name: 'Orders', href: '/app/orders', icon: ShoppingCart },
    ],
  },
  {
    label: 'Support',
    items: [
      { name: 'Messages', href: '/app/messages', icon: MessageSquare },
      { name: 'Tickets', href: '/app/tickets', icon: Ticket },
    ],
  },
  {
    label: 'Account',
    items: [
      { name: 'API Keys', href: '/app/api-keys', icon: Key },
      { name: 'Profile', href: '/app/profile', icon: User },
      { name: 'Settings', href: '/app/settings', icon: Settings },
    ],
  },
  {
    label: 'Security',
    items: [{ name: 'CTF Challenges', href: '/app/ctf', icon: Terminal }],
  },
];

const adminNavigation: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ name: 'Dashboard', href: '/admin/dashboard', icon: BarChart3 }],
  },
  {
    label: 'People',
    items: [
      { name: 'Users', href: '/admin/users', icon: Users },
      { name: 'Roles', href: '/admin/roles', icon: Shield },
      { name: 'Employees', href: '/admin/employees', icon: UserCog },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { name: 'Products', href: '/admin/products', icon: Package },
      { name: 'Categories', href: '/admin/categories', icon: Building2 },
      { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { name: 'Invoices', href: '/admin/invoices', icon: FileText },
    ],
  },
  {
    label: 'Platform',
    items: [
      { name: 'API Keys', href: '/admin/api-keys', icon: Key },
      { name: 'API Usage', href: '/admin/api-keys/usage', icon: Activity },
      { name: 'Tickets', href: '/admin/tickets', icon: Ticket },
      { name: 'Email', href: '/admin/email', icon: Mail },
      { name: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
      { name: 'CTF Challenges', href: '/app/ctf', icon: Terminal },
      { name: 'Demo Data', href: '/admin/demo', icon: Database },
    ],
  },
];

export function Sidebar({ isAdmin, onToggle, mobileOpen = false, onMobileClose }: SidebarProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const groups = isAdmin ? adminNavigation : clientNavigation;

  // Publish the sidebar width so the app shell can offset its content.
  useEffect(() => {
    document.documentElement.style.setProperty('--app-sidebar', collapsed ? '4.5rem' : '16rem');
  }, [collapsed]);

  // Close the mobile drawer on navigation.
  useEffect(() => {
    if (mobileOpen) onMobileClose?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, onMobileClose]);

  const toggleCollapsed = () => {
    setCollapsed((value) => !value);
    onToggle?.();
  };

  return (
    <>
      {/* Mobile scrim */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-[hsl(268_45%_12%/0.48)] backdrop-blur-sm transition-opacity duration-200 lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => onMobileClose?.()}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'glass-panel fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col rounded-none border-y-0 border-l-0',
          'transition-[transform,width] duration-300 ease-out lg:translate-x-0',
          'lg:w-[var(--app-sidebar)] lg:rounded-r-2xl lg:border-r',
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div
          className={cn(
            'flex h-[4.5rem] flex-none items-center gap-2 px-4',
            collapsed ? 'lg:justify-center lg:px-2' : 'justify-between',
          )}
        >
          <NavLink
            to={isAdmin ? '/admin/dashboard' : '/app/dashboard'}
            className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="MINZA dashboard"
          >
            <span className="relative flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Shield className="h-5 w-5" aria-hidden="true" />
              <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" aria-hidden="true" />
            </span>
            <span
              className={cn(
                'text-xl font-extrabold tracking-tight text-foreground',
                collapsed && 'lg:hidden',
              )}
            >
              MINZA
            </span>
          </NavLink>

          <button
            type="button"
            onClick={() => onMobileClose?.()}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={toggleCollapsed}
            className={cn(
              'hidden h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:flex',
              collapsed && 'absolute -right-3 top-[3.25rem] z-50 border border-border bg-popover shadow-sm',
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="sidebar-nav"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-2"
          aria-label={isAdmin ? 'Admin navigation' : 'Application navigation'}
        >
          {groups.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              <p
                className={cn(
                  'mb-1.5 px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground/70',
                  collapsed && 'lg:sr-only',
                )}
              >
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      title={collapsed ? item.name : undefined}
                      onClick={() => onMobileClose?.()}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium',
                          'transition-colors duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                          isActive
                            ? 'bg-primary/10 font-semibold text-primary dark:bg-primary/15'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                          collapsed && 'lg:justify-center lg:px-2',
                        )
                      }
                      aria-current={location.pathname === item.href ? 'page' : undefined}
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={cn(
                              'absolute inset-y-2 left-0 w-1 rounded-full bg-primary transition-opacity',
                              isActive ? 'opacity-100' : 'opacity-0',
                            )}
                            aria-hidden="true"
                          />
                          <Icon
                            className={cn(
                              'h-5 w-5 flex-none transition-transform duration-200 group-hover:scale-[1.06]',
                              isActive && 'text-primary',
                            )}
                            aria-hidden="true"
                          />
                          <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.name}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div
          className={cn(
            'flex-none border-t border-border/60 px-4 py-3.5',
            collapsed && 'lg:px-2',
          )}
        >
          <p
            className={cn(
              'text-xs font-medium text-muted-foreground',
              collapsed && 'lg:text-center',
            )}
          >
            {collapsed ? 'v1.0' : 'MINZA v1.0.0'}
          </p>
        </div>
      </aside>
    </>
  );
}
