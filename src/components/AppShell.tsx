import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  Flag,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  Users,
  X,
} from 'lucide-react';
import { getDashboardRoute, useApp } from '../context/AppContext';
import type { RoutePath, UserRole } from '../types';
import { BrandLogo, getInitials, roleLabel } from './ui/Primitives';

interface NavGroup {
  label: string;
  items: { label: string; route: RoutePath; icon: React.ComponentType<{ className?: string }> }[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    route,
    navigate,
    logout,
    enterPreviewRole,
    db,
    globalSearch,
    setGlobalSearch,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (!currentUser) return null;

  const dashboardRoute = getDashboardRoute(currentUser.role);

  const navGroups: NavGroup[] = [
    {
      label: 'Workspace',
      items: [
        {
          label:
            currentUser.role === 'admin'
              ? 'Admin Console'
              : currentUser.role === 'teacher'
                ? 'Faculty Overview'
                : 'Student Overview',
          route: dashboardRoute,
          icon: currentUser.role === 'admin' ? ShieldCheck : LayoutDashboard,
        },
        { label: 'Announcements', route: '/announcements', icon: Megaphone },
        { label: 'Academic Resources', route: '/resources', icon: BookOpen },
        { label: 'Messages', route: '/messages', icon: MessageSquare },
      ],
    },
    {
      label: 'Campus Life',
      items: [
        { label: 'University Events', route: '/events', icon: Calendar },
        { label: 'Societies', route: '/societies', icon: GraduationCap },
        { label: 'Project Teammates', route: '/teammates', icon: Users },
        { label: 'Marketplace', route: '/marketplace', icon: ShoppingBag },
        { label: 'Lost and Found', route: '/lost-and-found', icon: Compass },
      ],
    },
    {
      label: 'Account & Support',
      items: [
        { label: 'Complaints & Feedback', route: '/complaints', icon: Flag },
        { label: 'Profile', route: '/profile', icon: User },
        { label: 'Settings', route: '/settings', icon: Settings },
      ],
    },
  ];

  const unreadCount = db.notifications.filter((n) => !n.read).length;

  const quickResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const out: { label: string; meta: string; route: RoutePath }[] = [];
    db.announcements.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) {
        out.push({ label: a.title, meta: `Announcement · ${a.category}`, route: '/announcements' });
      }
    });
    db.resources.forEach((r) => {
      if (r.title.toLowerCase().includes(q) || r.courseCode.toLowerCase().includes(q)) {
        out.push({ label: r.title, meta: `Resource · ${r.courseCode}`, route: '/resources' });
      }
    });
    db.events.forEach((ev) => {
      if (ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q)) {
        out.push({ label: ev.title, meta: `Event · ${ev.date}`, route: '/events' });
      }
    });
    db.marketplace.forEach((m) => {
      if (m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) {
        out.push({ label: m.title, meta: `Marketplace · $${m.price}`, route: '/marketplace' });
      }
    });
    db.societies.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)) {
        out.push({ label: s.name, meta: `Society · ${s.category}`, route: '/societies' });
      }
    });
    return out.slice(0, 7);
  }, [globalSearch, db]);

  const handleNav = (path: RoutePath) => {
    navigate(path);
    setMobileOpen(false);
  };

  const routeTitle: Record<RoutePath, string> = {
    '/': 'Home',
    '/login': 'Sign In',
    '/register': 'Register',
    '/dashboard/student': 'Student Dashboard',
    '/dashboard/teacher': 'Teacher Dashboard',
    '/dashboard/admin': 'Admin Dashboard',
    '/announcements': 'Announcements',
    '/resources': 'Academic Resources',
    '/marketplace': 'Campus Marketplace',
    '/lost-and-found': 'Lost and Found',
    '/events': 'University Events',
    '/societies': 'Societies',
    '/teammates': 'Project Teammates',
    '/messages': 'Student–Teacher Communication',
    '/complaints': 'Complaints & Feedback',
    '/profile': 'User Profile',
    '/settings': 'Settings',
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B192C] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-md"
        >
          <BrandLogo inverted size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto thin-scroll px-3 py-5 space-y-6" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-medium tracking-wide text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = route === item.route;
                const Icon = item.icon;
                return (
                  <li key={item.route}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.route)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#3730A3] text-white'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.07]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-90" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Preview role switcher for testing all three dashboards clearly */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2.5">
        <div className="px-2">
          <p className="text-[11px] text-slate-400 mb-1.5">Local preview role</p>
          <div className="grid grid-cols-3 gap-1 bg-white/[0.06] p-1 rounded-lg">
            {(['student', 'teacher', 'admin'] as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  enterPreviewRole(role);
                  setMobileOpen(false);
                }}
                className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer capitalize ${
                  currentUser.role === role
                    ? 'bg-white text-[#0B192C]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out of preview</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#060F1E]/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 whitespace-nowrap">
              <span>UNI SPHERE</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#0B192C] truncate">{routeTitle[route]}</span>
            </div>
            <span className="sm:hidden font-display font-bold text-[#0B192C] text-sm truncate">
              {routeTitle[route]}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Input */}
            <div ref={searchRef} className="relative hidden md:block w-64 lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search campus..."
                aria-label="Search campus modules"
                className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#3730A3] transition-colors"
              />
              {searchFocused && globalSearch.trim().length > 0 ? (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-40">
                  {quickResults.length === 0 ? (
                    <p className="px-4 py-3 text-xs text-slate-500">
                      No matches found for &ldquo;{globalSearch.trim()}&rdquo;.
                    </p>
                  ) : (
                    quickResults.map((res, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          navigate(res.route);
                          setSearchFocused(false);
                          setGlobalSearch('');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#0B192C] truncate">{res.label}</p>
                        <p className="text-xs text-slate-500">{res.meta}</p>
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B192C] transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 ? (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#3730A3] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0B192C]">Notifications</span>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#3730A3] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {db.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          navigate(n.route);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                          n.read ? 'opacity-70' : 'bg-[#EEF2FF]/35'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#0B192C]">{n.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{n.detail}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{n.createdAt}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Open account menu"
              >
                <span className="w-8 h-8 rounded-lg bg-[#0B192C] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {getInitials(currentUser.name)}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-[#0B192C] whitespace-nowrap">
                    {currentUser.name}
                  </span>
                  <span className="block text-[11px] text-slate-500 whitespace-nowrap">
                    {roleLabel(currentUser.role)}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0B192C] truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/profile');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    User Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/settings');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Settings
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
