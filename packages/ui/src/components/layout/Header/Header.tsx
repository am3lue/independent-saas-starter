'use client';

import { useAuth } from '@minza/auth';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Bell,
  Moon,
  Sun,
  LogOut,
  User,
  Settings,
  Shield,
  Search,
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Ticket,
  MessageSquare,
  Key,
  BarChart3,
  FileText,
  Activity,
  Mail,
  Database,
  UserCog,
  Building2,
  CornerDownLeft,
} from 'lucide-react';
import { cn } from '@minza/shared';
import { api } from '@minza/api-client';
import { useTheme } from '@minza/ui/theme';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@radix-ui/react-dropdown-menu';
import { Button } from '@minza/ui/primitives/Button';
import { useEffect, useMemo, useRef, useState } from 'react';

interface HeaderProps {
  menuOpen?: boolean;
  onMenuClick?: () => void;
}

interface NotificationRow {
  id: string;
  title: string;
  body?: string | null;
  type?: string;
  isRead?: boolean | null;
  createdAt?: string | number | null;
}

interface Destination {
  label: string;
  group: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const clientDestinations: Destination[] = [
  { label: 'Dashboard', group: 'Overview', href: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Clients', group: 'Workspace', href: '/app/clients', icon: Users },
  { label: 'Products', group: 'Workspace', href: '/app/products', icon: Package },
  { label: 'Orders', group: 'Workspace', href: '/app/orders', icon: ShoppingCart },
  { label: 'Messages', group: 'Support', href: '/app/messages', icon: MessageSquare },
  { label: 'Tickets', group: 'Support', href: '/app/tickets', icon: Ticket },
  { label: 'API Keys', group: 'Account', href: '/app/api-keys', icon: Key },
  { label: 'Profile', group: 'Account', href: '/app/profile', icon: User },
  { label: 'Settings', group: 'Account', href: '/app/settings', icon: Settings },
];

const adminDestinations: Destination[] = [
  { label: 'Admin Dashboard', group: 'Overview', href: '/admin/dashboard', icon: BarChart3 },
  { label: 'Users', group: 'People', href: '/admin/users', icon: Users },
  { label: 'Roles', group: 'People', href: '/admin/roles', icon: Shield },
  { label: 'Employees', group: 'People', href: '/admin/employees', icon: UserCog },
  { label: 'Products', group: 'Commerce', href: '/admin/products', icon: Package },
  { label: 'Categories', group: 'Commerce', href: '/admin/categories', icon: Building2 },
  { label: 'Orders', group: 'Commerce', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Invoices', group: 'Commerce', href: '/admin/invoices', icon: FileText },
  { label: 'API Keys', group: 'Platform', href: '/admin/api-keys', icon: Key },
  { label: 'API Usage', group: 'Platform', href: '/admin/api-keys/usage', icon: Activity },
  { label: 'Tickets', group: 'Platform', href: '/admin/tickets', icon: Ticket },
  { label: 'Email', group: 'Platform', href: '/admin/email', icon: Mail },
  { label: 'Audit Logs', group: 'Platform', href: '/admin/audit-logs', icon: FileText },
  { label: 'Settings', group: 'Platform', href: '/admin/settings', icon: Settings },
  { label: 'Demo Data', group: 'Platform', href: '/admin/demo', icon: Database },
];

function timeAgo(value?: string | number | null) {
  if (!value) return '';
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Math.max(0, Date.now() - then);
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function Header({ menuOpen = false, onMenuClick }: HeaderProps) {
  const { user, logout, roles } = useAuth();
  const isAdmin = roles.some((r) => r === 'super_admin' || r === 'admin');
  const homeHref = isAdmin ? '/admin/dashboard' : '/app/dashboard';
  const { setTheme, resolvedTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const paletteInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);

  const destinations = isAdmin ? adminDestinations : clientDestinations;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return destinations.slice(0, 6);
    return destinations.filter(
      (d) => d.label.toLowerCase().includes(q) || d.group.toLowerCase().includes(q),
    );
  }, [query, destinations]);

  // Load the signed-in user's real notifications (endpoint returns 401 when signed out).
  useEffect(() => {
    let active = true;
    api.notifications
      .list({ limit: 20 })
      .then((res) => {
        if (!active) return;
        const payload = res as unknown as { data?: NotificationRow[]; unreadCount?: number };
        const rows = Array.isArray(payload.data) ? payload.data : [];
        setNotifications(rows);
        setUnreadCount(
          typeof payload.unreadCount === 'number'
            ? payload.unreadCount
            : rows.filter((n) => !n.isRead).length,
        );
      })
      .catch(() => {
        if (active) setNotifications([]);
      })
      .finally(() => {
        if (active) setNotificationsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  // ⌘K / Ctrl+K opens the command palette, Esc closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
      }
      if (e.key === 'Escape' && paletteOpen) {
        setPaletteOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [paletteOpen]);

  useEffect(() => {
    if (paletteOpen) {
      const id = window.setTimeout(() => paletteInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    setQuery('');
    setActiveIndex(0);
  }, [paletteOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const go = (href: string) => {
    setPaletteOpen(false);
    navigate(href);
  };

  const handlePaletteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % Math.max(results.length, 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % Math.max(results.length, 1));
    }
    if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex].href);
    }
  };

  const markAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications((rows) => rows.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      /* Leave the badge untouched when the request fails. */
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const menuItemClass =
    'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent data-[highlighted]:bg-accent';

  return (
    <>
      <header
        className="glass-panel sticky top-0 z-20 w-full rounded-none border-x-0 border-t-0 lg:rounded-tl-none"
        role="banner"
      >
        <div className="flex h-[4.5rem] items-center gap-3 px-4 md:px-6 lg:px-8">
          {/* Mobile navigation toggle */}
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="sidebar-nav"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Brand — only when the sidebar is off-canvas (below lg) */}
          <NavLink
            to={homeHref}
            className="flex items-center gap-2 rounded-lg lg:hidden"
            aria-label="MINZA home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-foreground">MINZA</span>
          </NavLink>

          {/* Search / command palette trigger */}
          <div className="hidden flex-1 md:block">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="group flex h-10 w-full max-w-sm items-center gap-2.5 rounded-xl border border-input/70 bg-card/60 px-3 text-left text-sm text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              aria-label="Search pages (opens with Control or Command plus K)"
              aria-haspopup="dialog"
            >
              <Search className="h-4 w-4 flex-none" aria-hidden="true" />
              <span className="flex-1 truncate">Search pages…</span>
              <kbd className="hidden rounded border border-border/70 bg-muted/70 px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground lg:block">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex-1 md:hidden" />

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:hidden"
              aria-label="Search pages"
              aria-haspopup="dialog"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={resolvedTheme === 'dark'}
            >
              {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="relative flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  aria-label={
                    unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
                  }
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[0.625rem] font-bold leading-none text-destructive-foreground">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[21rem] rounded-2xl border border-border bg-popover/95 p-2 text-popover-foreground shadow-lg backdrop-blur-xl"
                align="end"
                sideOffset={8}
              >
                <div className="flex items-center justify-between px-2 py-1.5">
                  <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Notifications
                  </DropdownMenuLabel>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="rounded text-[0.6875rem] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <DropdownMenuSeparator className="my-1 h-px bg-border" />
                {notifications.length === 0 ? (
                  <div className="px-2 py-6 text-center">
                    <p className="text-sm font-medium text-foreground">You're all caught up</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {notificationsLoaded
                        ? 'New activity will show up here.'
                        : 'Loading your notifications…'}
                    </p>
                  </div>
                ) : (
                  <div className="max-h-80 space-y-0.5 overflow-y-auto">
                    {notifications.slice(0, 8).map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        className="flex cursor-pointer flex-col items-start gap-0.5 rounded-lg px-2.5 py-2 outline-none transition-colors focus:bg-accent data-[highlighted]:bg-accent"
                      >
                        <span className="flex w-full items-center gap-2">
                          {!n.isRead && (
                            <span className="h-1.5 w-1.5 flex-none rounded-full bg-primary" aria-hidden="true" />
                          )}
                          <span className="flex-1 truncate text-sm font-medium text-foreground">
                            {n.title}
                          </span>
                          <span className="flex-none text-[0.6875rem] text-muted-foreground">
                            {timeAgo(n.createdAt)}
                          </span>
                        </span>
                        {n.body && (
                          <span className="line-clamp-2 pl-0 text-xs text-muted-foreground">
                            {n.body}
                          </span>
                        )}
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-11 w-11 rounded-full p-0"
                  aria-label="User menu"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-60 rounded-2xl border border-border bg-popover/95 p-2 text-popover-foreground shadow-lg backdrop-blur-xl"
                align="end"
                sideOffset={8}
              >
                <DropdownMenuLabel className="px-2.5 py-1.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 h-px bg-border" />
                <DropdownMenuItem asChild>
                  <NavLink to="/app/profile" className={menuItemClass}>
                    <User className="h-4 w-4" aria-hidden="true" />
                    Profile
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <NavLink to="/app/settings" className={menuItemClass}>
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    Settings
                  </NavLink>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <NavLink to="/admin/dashboard" className={menuItemClass}>
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                      Admin console
                    </NavLink>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="my-1 h-px bg-border" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive outline-none',
                    'transition-colors hover:bg-destructive/10 focus:bg-destructive/10 data-[highlighted]:bg-destructive/10',
                  )}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Command palette */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[hsl(268_45%_10%/0.45)] p-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search pages"
            className="glass-panel w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-border/70 px-4">
              <Search className="h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />
              <input
                ref={paletteInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Search pages and sections…"
                className="h-14 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                aria-label="Search pages"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[22rem] overflow-y-auto p-2" role="listbox" aria-label="Pages">
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                  No page matches “{query}”.
                </p>
              ) : (
                results.map((d, i) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={d.href}
                      type="button"
                      role="option"
                      aria-selected={i === activeIndex}
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => go(d.href)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                        i === activeIndex
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-accent',
                      )}
                    >
                      <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
                      <span className="flex-1 font-medium">{d.label}</span>
                      <span className="text-[0.6875rem] uppercase tracking-wide text-muted-foreground">
                        {d.group}
                      </span>
                      {i === activeIndex && (
                        <CornerDownLeft className="h-3.5 w-3.5 flex-none text-muted-foreground" aria-hidden="true" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
            <div className="flex items-center gap-4 border-t border-border/70 px-4 py-2 text-[0.6875rem] text-muted-foreground">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border/70 bg-muted/70 px-1 py-0.5">↑</kbd>
                <kbd className="rounded border border-border/70 bg-muted/70 px-1 py-0.5">↓</kbd>
                to move
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border/70 bg-muted/70 px-1 py-0.5">↵</kbd>
                to open
              </span>
              <span className="ml-auto flex items-center gap-1">
                <kbd className="rounded border border-border/70 bg-muted/70 px-1 py-0.5">esc</kbd>
                to close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
