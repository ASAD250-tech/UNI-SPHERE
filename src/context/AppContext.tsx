import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AcademicResource,
  Announcement,
  AppDatabase,
  AppSettings,
  CampusEvent,
  ComplaintItem,
  LostFoundItem,
  MarketplaceListing,
  RoutePath,
  TeammatePost,
  UserProfile,
  UserRole,
} from '../types';
import { DEFAULT_SETTINGS } from '../data/seedData';
import {
  loadDatabase,
  loadSessionUserId,
  resetDatabase,
  saveDatabase,
  saveSessionUserId,
} from '../services/storageService';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'error';
}

interface RegisterPayload {
  name: string;
  email: string;
  department: string;
  identifier: string;
  role: 'student' | 'teacher'; // Administrator self-assignment is explicitly disallowed
  yearOrTitle: string;
}

interface AppContextValue {
  db: AppDatabase;
  currentUser: UserProfile | null;
  route: RoutePath;
  isHydrating: boolean;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  navigate: (path: RoutePath) => void;
  loginAsEmail: (email: string) => { ok: boolean; error?: string };
  enterPreviewRole: (role: UserRole) => void;
  registerAccount: (payload: RegisterPayload) => { ok: boolean; error?: string };
  logout: () => void;
  toast: ToastMessage | null;
  showToast: (title: string, tone?: ToastMessage['tone']) => void;
  clearToast: () => void;
  // Data operations
  addAnnouncement: (input: Omit<Announcement, 'id' | 'authorId' | 'authorName' | 'authorRole' | 'createdAt'>) => void;
  deleteAnnouncement: (id: string) => void;
  togglePinAnnouncement: (id: string) => void;
  addResource: (input: Omit<AcademicResource, 'id' | 'uploadedById' | 'uploadedByName' | 'uploadedAt' | 'downloads'>) => void;
  incrementDownload: (id: string) => void;
  deleteResource: (id: string) => void;
  addListing: (input: Omit<MarketplaceListing, 'id' | 'sellerId' | 'sellerName' | 'sellerDepartment' | 'status' | 'createdAt'>) => void;
  updateListingStatus: (id: string, status: MarketplaceListing['status']) => void;
  deleteListing: (id: string) => void;
  addLostFound: (input: Omit<LostFoundItem, 'id' | 'reporterId' | 'reporterName' | 'status' | 'createdAt'>) => void;
  toggleLostFoundStatus: (id: string) => void;
  deleteLostFound: (id: string) => void;
  addEvent: (input: Omit<CampusEvent, 'id' | 'rsvpUserIds' | 'status'>) => void;
  toggleEventRsvp: (id: string) => void;
  deleteEvent: (id: string) => void;
  toggleSocietyMembership: (id: string) => void;
  addTeammatePost: (input: Omit<TeammatePost, 'id' | 'authorId' | 'authorName' | 'department' | 'status' | 'applicantIds' | 'createdAt'>) => void;
  toggleTeammateInterest: (id: string) => void;
  deleteTeammatePost: (id: string) => void;
  sendMessage: (threadId: string, body: string) => void;
  startConversation: (recipientId: string, subject: string, courseCode: string, body: string) => string | null;
  markThreadRead: (threadId: string) => void;
  addComplaint: (input: Omit<ComplaintItem, 'id' | 'submittedById' | 'submittedByName' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  updateComplaint: (id: string, status: ComplaintItem['status'], adminNote?: string) => void;
  deleteComplaint: (id: string) => void;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'department' | 'yearOrTitle' | 'bio' | 'skills' | 'officeHours' | 'phone'>>) => void;
  toggleUserStatus: (userId: string) => void;
  updateUserRoleByAdmin: (userId: string, role: UserRole) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  currentSettings: AppSettings;
  resetAllPreviewData: () => void;
}

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/login',
  '/register',
  '/dashboard/student',
  '/dashboard/teacher',
  '/dashboard/admin',
  '/announcements',
  '/resources',
  '/marketplace',
  '/lost-and-found',
  '/events',
  '/societies',
  '/teammates',
  '/messages',
  '/complaints',
  '/profile',
  '/settings',
];

function parseHashRoute(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const clean = raw.split('?')[0] as RoutePath;
  return VALID_ROUTES.includes(clean) ? clean : '/';
}

export function getDashboardRoute(role: UserRole): RoutePath {
  if (role === 'teacher') return '/dashboard/teacher';
  if (role === 'admin') return '/dashboard/admin';
  return '/dashboard/student';
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSessionUserId());
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [isHydrating, setIsHydrating] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === currentUserId) ?? null,
    [db.users, currentUserId]
  );

  // Brief initial hydration tick to render clean loading state cleanly
  useEffect(() => {
    const t = window.setTimeout(() => setIsHydrating(false), 180);
    return () => window.clearTimeout(t);
  }, []);

  // Persist DB changes to localStorage
  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  // Listen for hash route changes
  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((title: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast_${Date.now()}`;
    setToast({ id, title, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const navigate = useCallback((path: RoutePath) => {
    window.location.hash = path === '/' ? '' : path;
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const pushActivity = useCallback((actor: string, action: string, target: string, module: RoutePath) => {
    setDb((prev) => ({
      ...prev,
      activities: [
        { id: `act_${Date.now()}`, actor, action, target, module, timestamp: 'Just now' },
        ...prev.activities.slice(0, 14),
      ],
    }));
  }, []);

  const loginAsEmail = useCallback((email: string) => {
    const normalized = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) {
      return { ok: false, error: 'No local preview account matches that email. Use one of the listed preview profiles or register a new account.' };
    }
    if (user.accountStatus === 'suspended') {
      return { ok: false, error: 'This account is suspended in the local directory.' };
    }
    setCurrentUserId(user.id);
    saveSessionUserId(user.id);
    navigate(getDashboardRoute(user.role));
    showToast(`Signed in to preview as ${user.name}`);
    return { ok: true };
  }, [db.users, navigate, showToast]);

  const enterPreviewRole = useCallback((role: UserRole) => {
    const target = db.users.find((u) => u.role === role && u.accountStatus === 'active');
    if (!target) {
      showToast('No active preview account available for that role.', 'error');
      return;
    }
    setCurrentUserId(target.id);
    saveSessionUserId(target.id);
    navigate(getDashboardRoute(target.role));
    showToast(`Opened ${role} preview dashboard as ${target.name}`);
  }, [db.users, navigate, showToast]);

  const registerAccount = useCallback((payload: RegisterPayload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists in local preview storage.' };
    }
    // Enforce safe role boundary: never permit self-assigned admin role
    const safeRole: 'student' | 'teacher' = payload.role === 'teacher' ? 'teacher' : 'student';
    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      name: payload.name.trim(),
      email: normalizedEmail,
      role: safeRole,
      department: payload.department.trim(),
      identifier: payload.identifier.trim().toUpperCase(),
      yearOrTitle: payload.yearOrTitle.trim(),
      bio: `New ${safeRole} member in ${payload.department.trim()}.`,
      skills: [],
      accountStatus: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({ ...prev, users: [newUser, ...prev.users] }));
    setCurrentUserId(newUser.id);
    saveSessionUserId(newUser.id);
    navigate(getDashboardRoute(safeRole));
    showToast(`Created local preview ${safeRole} profile for ${newUser.name}`);
    return { ok: true };
  }, [db.users, navigate, showToast]);

  const logout = useCallback(() => {
    setCurrentUserId(null);
    saveSessionUserId(null);
    navigate('/');
    showToast('Signed out of local preview session', 'info');
  }, [navigate, showToast]);

  // --- Announcements ---
  const addAnnouncement = useCallback((input: Omit<Announcement, 'id' | 'authorId' | 'authorName' | 'authorRole' | 'createdAt'>) => {
    if (!currentUser) return;
    const item: Announcement = {
      ...input,
      id: `ann_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, announcements: [item, ...prev.announcements] }));
    pushActivity(currentUser.name, 'published an announcement', item.title, '/announcements');
    showToast('Announcement published locally');
  }, [currentUser, pushActivity, showToast]);

  const deleteAnnouncement = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }));
    showToast('Announcement removed', 'info');
  }, [showToast]);

  const togglePinAnnouncement = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)),
    }));
  }, []);

  // --- Academic Resources ---
  const addResource = useCallback((input: Omit<AcademicResource, 'id' | 'uploadedById' | 'uploadedByName' | 'uploadedAt' | 'downloads'>) => {
    if (!currentUser) return;
    const item: AcademicResource = {
      ...input,
      id: `res_${Date.now()}`,
      uploadedById: currentUser.id,
      uploadedByName: currentUser.name,
      uploadedAt: new Date().toISOString().slice(0, 10),
      downloads: 0,
    };
    setDb((prev) => ({ ...prev, resources: [item, ...prev.resources] }));
    pushActivity(currentUser.name, `added ${item.courseCode} resource`, item.title, '/resources');
    showToast('Resource record saved (metadata only in local preview)');
  }, [currentUser, pushActivity, showToast]);

  const incrementDownload = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === id ? { ...r, downloads: r.downloads + 1 } : r)),
    }));
    showToast('Resource download tracked (connect Firebase Storage for real file hosting)', 'info');
  }, [showToast]);

  const deleteResource = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, resources: prev.resources.filter((r) => r.id !== id) }));
    showToast('Resource removed', 'info');
  }, [showToast]);

  // --- Marketplace ---
  const addListing = useCallback((input: Omit<MarketplaceListing, 'id' | 'sellerId' | 'sellerName' | 'sellerDepartment' | 'status' | 'createdAt'>) => {
    if (!currentUser) return;
    const item: MarketplaceListing = {
      ...input,
      id: `mkt_${Date.now()}`,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerDepartment: currentUser.department,
      status: 'Available',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({ ...prev, marketplace: [item, ...prev.marketplace] }));
    pushActivity(currentUser.name, 'posted a marketplace listing', item.title, '/marketplace');
    showToast('Marketplace listing posted');
  }, [currentUser, pushActivity, showToast]);

  const updateListingStatus = useCallback((id: string, status: MarketplaceListing['status']) => {
    setDb((prev) => ({
      ...prev,
      marketplace: prev.marketplace.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    showToast(`Listing marked as ${status}`, 'info');
  }, [showToast]);

  const deleteListing = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, marketplace: prev.marketplace.filter((m) => m.id !== id) }));
    showToast('Listing removed', 'info');
  }, [showToast]);

  // --- Lost & Found ---
  const addLostFound = useCallback((input: Omit<LostFoundItem, 'id' | 'reporterId' | 'reporterName' | 'status' | 'createdAt'>) => {
    if (!currentUser) return;
    const item: LostFoundItem = {
      ...input,
      id: `lf_${Date.now()}`,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({ ...prev, lostFound: [item, ...prev.lostFound] }));
    pushActivity(currentUser.name, `reported a ${item.type.toLowerCase()} item`, item.title, '/lost-and-found');
    showToast(`${item.type} item report submitted`);
  }, [currentUser, pushActivity, showToast]);

  const toggleLostFoundStatus = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      lostFound: prev.lostFound.map((l) => (l.id === id ? { ...l, status: l.status === 'Open' ? 'Resolved' : 'Open' } : l)),
    }));
    showToast('Item status updated', 'info');
  }, [showToast]);

  const deleteLostFound = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, lostFound: prev.lostFound.filter((l) => l.id !== id) }));
    showToast('Report deleted', 'info');
  }, [showToast]);

  // --- Events ---
  const addEvent = useCallback((input: Omit<CampusEvent, 'id' | 'rsvpUserIds' | 'status'>) => {
    if (!currentUser) return;
    const item: CampusEvent = {
      ...input,
      id: `evt_${Date.now()}`,
      rsvpUserIds: [],
      status: 'Upcoming',
    };
    setDb((prev) => ({ ...prev, events: [item, ...prev.events] }));
    pushActivity(currentUser.name, 'scheduled campus event', item.title, '/events');
    showToast('Event added to university calendar');
  }, [currentUser, pushActivity, showToast]);

  const toggleEventRsvp = useCallback((id: string) => {
    if (!currentUser) return;
    let joined = false;
    setDb((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== id) return ev;
        const exists = ev.rsvpUserIds.includes(currentUser.id);
        joined = !exists;
        return {
          ...ev,
          rsvpUserIds: exists
            ? ev.rsvpUserIds.filter((uid) => uid !== currentUser.id)
            : [...ev.rsvpUserIds, currentUser.id],
        };
      }),
    }));
    showToast(joined ? 'Seat reserved for this event' : 'RSVP cancelled', joined ? 'success' : 'info');
  }, [currentUser, showToast]);

  const deleteEvent = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
    showToast('Event deleted', 'info');
  }, [showToast]);

  // --- Societies ---
  const toggleSocietyMembership = useCallback((id: string) => {
    if (!currentUser) return;
    let joined = false;
    setDb((prev) => ({
      ...prev,
      societies: prev.societies.map((soc) => {
        if (soc.id !== id) return soc;
        const exists = soc.memberIds.includes(currentUser.id);
        joined = !exists;
        return {
          ...soc,
          memberIds: exists
            ? soc.memberIds.filter((uid) => uid !== currentUser.id)
            : [...soc.memberIds, currentUser.id],
        };
      }),
    }));
    showToast(joined ? 'Joined society membership roster' : 'Left society roster', joined ? 'success' : 'info');
  }, [currentUser, showToast]);

  // --- Teammates ---
  const addTeammatePost = useCallback((input: Omit<TeammatePost, 'id' | 'authorId' | 'authorName' | 'department' | 'status' | 'applicantIds' | 'createdAt'>) => {
    if (!currentUser) return;
    const item: TeammatePost = {
      ...input,
      id: `tm_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      department: currentUser.department,
      status: 'Recruiting',
      applicantIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setDb((prev) => ({ ...prev, teammates: [item, ...prev.teammates] }));
    pushActivity(currentUser.name, 'posted teammate request', item.projectTitle, '/teammates');
    showToast('Project teammate call published');
  }, [currentUser, pushActivity, showToast]);

  const toggleTeammateInterest = useCallback((id: string) => {
    if (!currentUser) return;
    let applied = false;
    setDb((prev) => ({
      ...prev,
      teammates: prev.teammates.map((p) => {
        if (p.id !== id) return p;
        const exists = p.applicantIds.includes(currentUser.id);
        applied = !exists;
        return {
          ...p,
          applicantIds: exists
            ? p.applicantIds.filter((uid) => uid !== currentUser.id)
            : [...p.applicantIds, currentUser.id],
        };
      }),
    }));
    showToast(applied ? 'Interest sent to project lead' : 'Withdrew interest', applied ? 'success' : 'info');
  }, [currentUser, showToast]);

  const deleteTeammatePost = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, teammates: prev.teammates.filter((p) => p.id !== id) }));
    showToast('Project post removed', 'info');
  }, [showToast]);

  // --- Messages ---
  const sendMessage = useCallback((threadId: string, body: string) => {
    if (!currentUser || !body.trim()) return;
    setDb((prev) => ({
      ...prev,
      conversations: prev.conversations.map((t) => {
        if (t.id !== threadId) return t;
        const otherIds = t.participantIds.filter((pid) => pid !== currentUser.id);
        return {
          ...t,
          updatedAt: new Date().toISOString(),
          unreadFor: otherIds,
          messages: [
            ...t.messages,
            {
              id: `msg_${Date.now()}`,
              senderId: currentUser.id,
              senderName: currentUser.name,
              senderRole: currentUser.role,
              body: body.trim(),
              sentAt: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
  }, [currentUser]);

  const startConversation = useCallback((recipientId: string, subject: string, courseCode: string, body: string): string | null => {
    if (!currentUser) return null;
    const recipient = db.users.find((u) => u.id === recipientId);
    if (!recipient) return null;
    const threadId = `conv_${Date.now()}`;
    const newThread = {
      id: threadId,
      subject: subject.trim(),
      courseCode: courseCode.trim() || undefined,
      participantIds: [currentUser.id, recipient.id],
      participantNames: { [currentUser.id]: currentUser.name, [recipient.id]: recipient.name },
      participantRoles: { [currentUser.id]: currentUser.role, [recipient.id]: recipient.role },
      unreadFor: [recipient.id],
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: `msg_${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderRole: currentUser.role,
          body: body.trim(),
          sentAt: new Date().toISOString(),
        },
      ],
    };
    setDb((prev) => ({ ...prev, conversations: [newThread, ...prev.conversations] }));
    showToast(`Message sent to ${recipient.name}`);
    return threadId;
  }, [currentUser, db.users, showToast]);

  const markThreadRead = useCallback((threadId: string) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      conversations: prev.conversations.map((t) =>
        t.id === threadId ? { ...t, unreadFor: t.unreadFor.filter((uid) => uid !== currentUser.id) } : t
      ),
    }));
  }, [currentUser]);

  // --- Complaints ---
  const addComplaint = useCallback((input: Omit<ComplaintItem, 'id' | 'submittedById' | 'submittedByName' | 'status' | 'createdAt' | 'updatedAt'>) => {
    if (!currentUser) return;
    const today = new Date().toISOString().slice(0, 10);
    const item: ComplaintItem = {
      ...input,
      id: `cmp_${Date.now()}`,
      submittedById: currentUser.id,
      submittedByName: input.anonymous ? 'Anonymous Member' : currentUser.name,
      status: 'Submitted',
      createdAt: today,
      updatedAt: today,
    };
    setDb((prev) => ({ ...prev, complaints: [item, ...prev.complaints] }));
    showToast('Feedback ticket submitted to administration');
  }, [currentUser, showToast]);

  const updateComplaint = useCallback((id: string, status: ComplaintItem['status'], adminNote?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setDb((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status, adminNote: adminNote ?? c.adminNote, updatedAt: today } : c
      ),
    }));
    showToast(`Ticket updated to ${status}`);
  }, [showToast]);

  const deleteComplaint = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, complaints: prev.complaints.filter((c) => c.id !== id) }));
    showToast('Feedback ticket removed', 'info');
  }, [showToast]);

  // --- Users / Profile / Admin ---
  const updateProfile = useCallback((updates: Partial<Pick<UserProfile, 'name' | 'department' | 'yearOrTitle' | 'bio' | 'skills' | 'officeHours' | 'phone'>>) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
    }));
    showToast('Profile saved to local preview storage');
  }, [currentUser, showToast]);

  const toggleUserStatus = useCallback((userId: string) => {
    if (currentUser?.role !== 'admin') return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, accountStatus: u.accountStatus === 'active' ? 'suspended' : 'active' } : u
      ),
    }));
    showToast('Member account status updated');
  }, [currentUser, showToast]);

  const updateUserRoleByAdmin = useCallback((userId: string, role: UserRole) => {
    if (currentUser?.role !== 'admin') return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
    }));
    showToast(`Role updated to ${role}`);
  }, [currentUser, showToast]);

  // --- Notifications & Settings ---
  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const currentSettings: AppSettings = useMemo(() => {
    if (!currentUser) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(db.settingsByUser[currentUser.id] ?? {}) };
  }, [currentUser, db.settingsByUser]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      settingsByUser: {
        ...prev.settingsByUser,
        [currentUser.id]: { ...DEFAULT_SETTINGS, ...(prev.settingsByUser[currentUser.id] ?? {}), ...updates },
      },
    }));
    showToast('Preferences saved');
  }, [currentUser, showToast]);

  const resetAllPreviewData = useCallback(() => {
    const fresh = resetDatabase();
    setDb(fresh);
    showToast('Local preview data reset to initial campus sample records', 'info');
  }, [showToast]);

  const value: AppContextValue = {
    db,
    currentUser,
    route,
    isHydrating,
    globalSearch,
    setGlobalSearch,
    navigate,
    loginAsEmail,
    enterPreviewRole,
    registerAccount,
    logout,
    toast,
    showToast,
    clearToast,
    addAnnouncement,
    deleteAnnouncement,
    togglePinAnnouncement,
    addResource,
    incrementDownload,
    deleteResource,
    addListing,
    updateListingStatus,
    deleteListing,
    addLostFound,
    toggleLostFoundStatus,
    deleteLostFound,
    addEvent,
    toggleEventRsvp,
    deleteEvent,
    toggleSocietyMembership,
    addTeammatePost,
    toggleTeammateInterest,
    deleteTeammatePost,
    sendMessage,
    startConversation,
    markThreadRead,
    addComplaint,
    updateComplaint,
    deleteComplaint,
    updateProfile,
    toggleUserStatus,
    updateUserRoleByAdmin,
    markAllNotificationsRead,
    markNotificationRead,
    updateSettings,
    currentSettings,
    resetAllPreviewData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
