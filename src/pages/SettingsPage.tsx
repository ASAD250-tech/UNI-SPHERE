import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LocalModeNotice, PageHeader } from '../components/ui/Primitives';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-[#0B192C]">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-[#3730A3]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`block w-4.5 h-4.5 bg-white rounded-full shadow-xs transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { currentSettings, updateSettings, resetAllPreviewData, currentUser } = useApp();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Configure notification preferences, directory visibility, and local preview storage controls."
      />

      <LocalModeNotice />

      {/* Notification Preferences */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-5">
        <h2 className="font-display text-base font-bold text-[#0B192C] pb-2 border-b border-slate-100">
          Notifications
        </h2>
        <div className="divide-y divide-slate-100">
          <ToggleRow
            label="Announcement alerts"
            description="Highlight urgent examination and administrative notices in your header bell."
            checked={currentSettings.announcementAlerts}
            onChange={(val) => updateSettings({ announcementAlerts: val })}
          />
          <ToggleRow
            label="Event reminders"
            description="Receive reminders before events you have reserved a seat for."
            checked={currentSettings.eventReminders}
            onChange={(val) => updateSettings({ eventReminders: val })}
          />
          <ToggleRow
            label="Weekly email digest"
            description="Preference saved for when institutional email delivery is configured."
            checked={currentSettings.emailDigest}
            onChange={(val) => updateSettings({ emailDigest: val })}
          />
        </div>
      </section>

      {/* Privacy & Directory */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-5 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B192C]">
          Profile visibility
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { id: 'campus' as const, title: 'Whole campus', desc: 'Visible to all signed-in members' },
            { id: 'department' as const, title: 'Department only', desc: `${currentUser?.department ?? 'Your department'}` },
            { id: 'private' as const, title: 'Restricted', desc: 'Only faculty & administration' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateSettings({ profileVisibility: opt.id })}
              className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                currentSettings.profileVisibility === opt.id
                  ? 'border-[#3730A3] bg-[#EEF2FF]/50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-semibold text-[#0B192C]">{opt.title}</p>
              <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Backend Connection Status */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#0B192C]">
          Cloud backend status
        </h2>
        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Firebase Authentication</span>
            <span className="text-xs font-semibold text-amber-700">Not connected</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Cloud Firestore Database</span>
            <span className="text-xs font-semibold text-amber-700">Not connected</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Firebase Storage</span>
            <span className="text-xs font-semibold text-amber-700">Not connected</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Current Workspace Persistence</span>
            <span className="text-xs font-medium text-slate-700">Browser local storage (preview)</span>
          </div>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed pt-1">
          Firebase setup was declined during project initialization. To enable real multi-user
          authentication, persistent cloud records, role-based Firestore security rules, and file
          uploads, ask to connect Firebase when you are ready.
        </p>
      </section>

      {/* Reset Local Preview Data */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0B192C]">
            Reset local sample data
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Restore initial sample announcements, resources, events, listings, and conversations in
            this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAllPreviewData}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-[#0B192C] hover:border-[#0B192C] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Preview Data</span>
        </button>
      </section>
    </div>
  );
}
