import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Flag,
  Megaphone,
  MessageSquare,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  LocalModeNotice,
  PageHeader,
  StatMetric,
  formatShortDate,
  roleLabel,
} from '../components/ui/Primitives';
import type { ComplaintItem, UserRole } from '../types';

export function StudentDashboard() {
  const { db, currentUser, navigate } = useApp();
  if (!currentUser) return null;

  const firstName = currentUser.name.split(' ')[0];
  const upcomingEvents = db.events.filter((e) => e.status === 'Upcoming');
  const recentResources = db.resources.slice(0, 4);
  const latestListings = db.marketplace.filter((m) => m.status === 'Available').slice(0, 4);
  const unreadThreads = db.conversations.filter(
    (c) => c.participantIds.includes(currentUser.id) && c.unreadFor.includes(currentUser.id)
  ).length;

  return (
    <div className="space-y-7">
      <PageHeader
        meta={`${currentUser.department} · ${currentUser.identifier}`}
        title={`Welcome back, ${firstName}`}
        description="Here is your campus snapshot across announcements, upcoming events, course materials, marketplace exchanges, and community activity."
        action={
          <button
            type="button"
            onClick={() => navigate('/teammates')}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#3730A3] text-white hover:bg-[#312E81] transition-colors cursor-pointer whitespace-nowrap"
          >
            Find Teammates
          </button>
        }
      />

      {/* Statistics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Total announcements"
          value={db.announcements.length}
          subtext={`${db.announcements.filter((a) => a.priority === 'Urgent').length} urgent notice`}
          onClick={() => navigate('/announcements')}
        />
        <StatMetric
          label="Upcoming events"
          value={upcomingEvents.length}
          subtext={`${upcomingEvents.filter((e) => e.rsvpUserIds.includes(currentUser.id)).length} RSVP confirmed`}
          onClick={() => navigate('/events')}
        />
        <StatMetric
          label="Academic resources"
          value={db.resources.length}
          subtext="Notes, manuals & past papers"
          onClick={() => navigate('/resources')}
        />
        <StatMetric
          label="Unread faculty messages"
          value={unreadThreads}
          subtext="Student–teacher inbox"
          onClick={() => navigate('/messages')}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-display text-sm font-bold text-[#0B192C] mb-3.5">Quick actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            { label: 'Course Resources', route: '/resources' as const, icon: BookOpen },
            { label: 'Message Faculty', route: '/messages' as const, icon: MessageSquare },
            { label: 'Post Listing', route: '/marketplace' as const, icon: ShoppingBag },
            { label: 'Lost & Found', route: '/lost-and-found' as const, icon: Compass },
            { label: 'Submit Feedback', route: '/complaints' as const, icon: Flag },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={() => navigate(act.route)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#3730A3] text-sm font-medium text-[#0B192C] transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 text-[#3730A3] shrink-0" />
                <span className="truncate">{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Recently Uploaded Resources */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B192C]">
                Recently uploaded resources
              </h2>
              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="text-xs font-semibold text-[#3730A3] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentResources.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B192C] truncate">{r.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span className="font-mono text-slate-600">{r.courseCode}</span>
                      {' · '}
                      {r.type}
                      {' · '}
                      {r.uploadedByName}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                    {r.fileSize}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Latest Marketplace Listings */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B192C]">
                Latest marketplace listings
              </h2>
              <button
                type="button"
                onClick={() => navigate('/marketplace')}
                className="text-xs font-semibold text-[#3730A3] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Browse market</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {latestListings.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate('/marketplace')}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B192C] truncate">{m.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {m.category} · {m.condition} · {m.location}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#0B192C] shrink-0 tabular-nums">
                    ${m.price}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Upcoming Events */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B192C]">Upcoming events</h2>
              <button
                type="button"
                onClick={() => navigate('/events')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Calendar
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingEvents.slice(0, 3).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => navigate('/events')}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-mono text-[#3730A3] tabular-nums">
                    {ev.date} · {ev.time}
                  </p>
                  <p className="text-sm font-semibold text-[#0B192C] mt-0.5">{ev.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{ev.venue}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Community Activities */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-display text-base font-bold text-[#0B192C]">
                Recent community activity
              </h2>
            </div>
            <ul className="divide-y divide-slate-100">
              {db.activities.slice(0, 5).map((act) => (
                <li key={act.id} className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => navigate(act.module)}
                    className="text-left w-full cursor-pointer group"
                  >
                    <p className="text-[13px] text-slate-700 leading-snug">
                      <span className="font-semibold text-[#0B192C]">{act.actor}</span>{' '}
                      {act.action}:{' '}
                      <span className="font-medium text-[#3730A3] group-hover:underline">
                        {act.target}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">{act.timestamp}</p>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TeacherDashboard() {
  const { db, currentUser, navigate } = useApp();
  if (!currentUser) return null;

  const myResources = db.resources.filter((r) => r.uploadedById === currentUser.id);
  const myAnnouncements = db.announcements.filter((a) => a.authorId === currentUser.id);
  const myThreads = db.conversations.filter((c) => c.participantIds.includes(currentUser.id));
  const totalDownloads = myResources.reduce((acc, r) => acc + r.downloads, 0);

  return (
    <div className="space-y-7">
      <PageHeader
        meta={`${currentUser.yearOrTitle} · ${currentUser.identifier}`}
        title={`Faculty Workspace · ${currentUser.name}`}
        description="Manage published course announcements, share academic learning materials, and respond to student inquiry threads."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className="px-3.5 py-2 text-sm font-medium rounded-lg bg-white border border-slate-300 text-[#0B192C] hover:border-[#0B192C] transition-colors cursor-pointer whitespace-nowrap"
            >
              Add Resource
            </button>
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Post Notice</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Uploaded materials"
          value={myResources.length}
          subtext={`${db.resources.length} total in library`}
          onClick={() => navigate('/resources')}
        />
        <StatMetric
          label="Resource downloads"
          value={totalDownloads}
          subtext="Across your course files"
          onClick={() => navigate('/resources')}
        />
        <StatMetric
          label="Published notices"
          value={myAnnouncements.length}
          subtext="Department announcements"
          onClick={() => navigate('/announcements')}
        />
        <StatMetric
          label="Student threads"
          value={myThreads.length}
          subtext={`${myThreads.filter((t) => t.unreadFor.includes(currentUser.id)).length} awaiting reply`}
          onClick={() => navigate('/messages')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Learning Materials */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B192C]">Learning materials</h2>
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
            >
              Manage catalog
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-5 text-right">Downloads</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.resources.slice(0, 5).map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono text-xs text-[#3730A3] whitespace-nowrap">
                      {r.courseCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0B192C] max-w-[260px] truncate">
                      {r.title}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">{r.type}</td>
                    <td className="py-3 px-5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {r.downloads}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Student Communication */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B192C]">
              Student communication
            </h2>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
            >
              Open inbox
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {myThreads.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No active student inquiry threads.</p>
            ) : (
              myThreads.map((t) => {
                const lastMsg = t.messages[t.messages.length - 1];
                const unread = t.unreadFor.includes(currentUser.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigate('/messages')}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[#3730A3]">
                        {t.courseCode ?? 'General'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {unread ? 'Unread' : 'Replied'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#0B192C] mt-1">{t.subject}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{lastMsg?.body}</p>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Announcements Strip */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B192C]">Recent announcements</h2>
          <button
            type="button"
            onClick={() => navigate('/announcements')}
            className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Manage notices
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {db.announcements.slice(0, 4).map((a) => (
            <div key={a.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0B192C] truncate">{a.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {a.category} · {a.priority} · {a.authorName}
                </p>
              </div>
              <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                {formatShortDate(a.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

type AdminTab = 'users' | 'announcements' | 'events' | 'resources' | 'listings' | 'complaints';

export function AdminDashboard() {
  const {
    db,
    currentUser,
    toggleUserStatus,
    updateUserRoleByAdmin,
    deleteAnnouncement,
    togglePinAnnouncement,
    deleteEvent,
    deleteResource,
    deleteListing,
    updateComplaint,
    deleteComplaint,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('users');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const tabs: { id: AdminTab; label: string; count: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'users', label: 'Users', count: db.users.length, icon: Users },
    { id: 'announcements', label: 'Announcements', count: db.announcements.length, icon: Megaphone },
    { id: 'events', label: 'Events', count: db.events.length, icon: Calendar },
    { id: 'resources', label: 'Resources', count: db.resources.length, icon: BookOpen },
    { id: 'listings', label: 'Marketplace', count: db.marketplace.length, icon: ShoppingBag },
    { id: 'complaints', label: 'Complaints', count: db.complaints.length, icon: Flag },
  ];

  const openComplaints = db.complaints.filter((c) => c.status !== 'Resolved').length;

  return (
    <div className="space-y-7">
      <PageHeader
        meta={`Office of Academic Operations · ${currentUser.identifier}`}
        title="Administration Console"
        description="Central oversight for campus directory users, notices, events, resources, marketplace listings, and submitted complaints."
        action={
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="px-3.5 py-2 text-sm font-medium rounded-lg bg-white border border-slate-300 text-[#0B192C] hover:border-[#0B192C] transition-colors cursor-pointer whitespace-nowrap"
          >
            Platform Settings
          </button>
        }
      />

      <LocalModeNotice />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric label="Directory accounts" value={db.users.length} subtext="Students, faculty & staff" />
        <StatMetric label="Active notices" value={db.announcements.length} subtext={`${db.announcements.filter((a) => a.pinned).length} pinned`} />
        <StatMetric label="Scheduled events" value={db.events.length} subtext="Across campus venues" />
        <StatMetric label="Open feedback tickets" value={openComplaints} subtext={`${db.complaints.length} total submitted`} />
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit max-w-full overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">{t.count}</span>
            </button>
          );
        })}
      </div>

      {/* Active Management Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Member</th>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <p className="font-semibold text-[#0B192C]">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {u.identifier}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {u.department}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => updateUserRoleByAdmin(u.id, e.target.value as UserRole)}
                        className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-[#3730A3]"
                      >
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                      <span className={u.accountStatus === 'active' ? 'text-emerald-700' : 'text-red-700'}>
                        {u.accountStatus === 'active' ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      {u.id === currentUser.id ? (
                        <span className="text-xs text-slate-400">Current ({roleLabel(u.role)})</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                        >
                          {u.accountStatus === 'active' ? 'Suspend' : 'Restore'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.announcements.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-semibold text-[#0B192C] max-w-xs truncate">
                      {a.title}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{a.category}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{a.authorName}</td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-700">{a.priority}</td>
                    <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => togglePinAnnouncement(a.id)}
                        className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                      >
                        {a.pinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnnouncement(a.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'events' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Event</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4 text-right">RSVPs</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-semibold text-[#0B192C]">{ev.title}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {ev.date}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{ev.venue}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {ev.rsvpUserIds.length} / {ev.capacity}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'resources' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Resource</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Contributor</th>
                  <th className="py-3 px-4 text-right">Downloads</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.resources.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-semibold text-[#0B192C]">{r.title}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#3730A3]">{r.courseCode}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{r.uploadedByName}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {r.downloads}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteResource(r.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'listings' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 font-medium">
                  <th className="py-3 px-5">Listing</th>
                  <th className="py-3 px-4">Seller</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.marketplace.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-semibold text-[#0B192C]">{m.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{m.sellerName}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{m.status}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      ${m.price}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteListing(m.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'complaints' && (
          <div className="divide-y divide-slate-100">
            {db.complaints.map((c) => (
              <div key={c.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {c.category} · Priority: {c.priority} · Submitted by {c.submittedByName} ·{' '}
                      {c.createdAt}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#0B192C] mt-1">
                      {c.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${c.title}`}
                      value={c.status}
                      onChange={(e) =>
                        updateComplaint(
                          c.id,
                          e.target.value as ComplaintItem['status'],
                          noteDrafts[c.id] ?? c.adminNote
                        )
                      }
                      className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#3730A3]"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteComplaint(c.id)}
                      aria-label="Delete ticket"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDrafts[c.id] ?? c.adminNote ?? ''}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    placeholder="Add administrative update note..."
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#3730A3]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaint(c.id, c.status, noteDrafts[c.id] ?? c.adminNote ?? '')
                    }
                    className="px-3.5 h-9 text-xs font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
