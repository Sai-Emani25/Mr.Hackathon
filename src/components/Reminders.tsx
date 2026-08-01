import React, { useState, useEffect } from 'react';
import { Hackathon, TrackedHackathon, ReminderNotification } from '../types';
import { Bell, BellOff, Plus, Clock, Trash2, CheckCircle2, AlertCircle, Sparkles, Volume2, ShieldCheck, X } from 'lucide-react';
import { formatDateTimeString } from '../utils/calendar';

interface RemindersProps {
  hackathon: Hackathon;
  tracked?: TrackedHackathon;
  onUpdateReminders: (hackathonId: string, reminders: ReminderNotification[]) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Reminders: React.FC<RemindersProps> = ({
  hackathon,
  tracked,
  onUpdateReminders,
  isOpen = true,
  onClose,
}) => {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [customLabel, setCustomLabel] = useState('');
  const [customTimestamp, setCustomTimestamp] = useState('');
  const [selectedHoursOffset, setSelectedHoursOffset] = useState<number | null>(24);
  const [testNotificationSent, setTestNotificationSent] = useState(false);

  // Check notification permissions on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  // Sync default datetime for custom picker to submission deadline or 24 hours before
  useEffect(() => {
    const deadlineDate = new Date(hackathon.submissionDeadline);
    if (!isNaN(deadlineDate.getTime())) {
      // 24h before by default
      const defaultTime = new Date(deadlineDate.getTime() - 24 * 60 * 60 * 1000);
      const isoLocal = new Date(defaultTime.getTime() - defaultTime.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setCustomTimestamp(isoLocal);
    }
  }, [hackathon.submissionDeadline]);

  const reminders = tracked?.reminders || [];

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Browser notifications are not supported in this browser.');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setPermissionStatus(res);
      if (res === 'granted') {
        new Notification('🚨 Mr. Hackathon Reminders Enabled!', {
          body: `You will now receive push notification alerts for upcoming submission deadlines like ${hackathon.title}.`,
          icon: '/favicon.ico',
        });
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
  };

  const sendTestNotification = () => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`🔔 Test Reminder: ${hackathon.title}`, {
        body: `Submission deadline: ${formatDateTimeString(hackathon.submissionDeadline)}. Get ready to submit!`,
        icon: '/favicon.ico',
      });
      setTestNotificationSent(true);
      setTimeout(() => setTestNotificationSent(false), 3000);
    } else {
      alert(`Test Alert for ${hackathon.title}: Submission Deadline is ${formatDateTimeString(hackathon.submissionDeadline)}.`);
    }
  };

  const addPresetReminder = (hoursBefore: number, defaultLabel?: string) => {
    const deadlineDate = new Date(hackathon.submissionDeadline);
    const targetTime = new Date(deadlineDate.getTime() - hoursBefore * 60 * 60 * 1000);
    
    let label = defaultLabel;
    if (!label) {
      if (hoursBefore >= 24) {
        label = `🚨 ${hoursBefore / 24} Day${hoursBefore > 24 ? 's' : ''} Before Submission Deadline`;
      } else if (hoursBefore === 1) {
        label = `⚠️ 1 Hour Final Countdown Alert!`;
      } else {
        label = `⏳ ${hoursBefore} Hours Before Submission Deadline`;
      }
    }

    const newReminder: ReminderNotification = {
      id: `rem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      label,
      date: targetTime.toISOString(),
      hoursBeforeDeadline: hoursBefore,
      active: true,
      triggered: false,
    };

    const updated = [...reminders, newReminder];
    onUpdateReminders(hackathon.id, updated);
  };

  const addCustomReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTimestamp) return;

    const targetDate = new Date(customTimestamp);
    if (isNaN(targetDate.getTime())) return;

    const deadlineDate = new Date(hackathon.submissionDeadline);
    const hoursBefore = Math.round((deadlineDate.getTime() - targetDate.getTime()) / (1000 * 60 * 60));

    const label = customLabel.trim() || `🔔 Custom Reminder (${formatDateTimeString(targetDate.toISOString())})`;

    const newReminder: ReminderNotification = {
      id: `rem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      label,
      date: targetDate.toISOString(),
      hoursBeforeDeadline: hoursBefore,
      active: true,
      triggered: false,
    };

    onUpdateReminders(hackathon.id, [...reminders, newReminder]);
    setCustomLabel('');
  };

  const toggleReminderActive = (reminderId: string) => {
    const updated = reminders.map(r => (r.id === reminderId ? { ...r, active: !r.active } : r));
    onUpdateReminders(hackathon.id, updated);
  };

  const deleteReminder = (reminderId: string) => {
    const updated = reminders.filter(r => r.id !== reminderId);
    onUpdateReminders(hackathon.id, updated);
  };

  if (!isOpen) return null;

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Submission Deadline Push Reminders</span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Configure automated notification timestamps for <strong className="text-indigo-300">{hackathon.title}</strong>
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Push Notification Permission Status Banner */}
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          {permissionStatus === 'granted' ? (
            <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Browser Push Notifications: <strong>Enabled</strong></span>
            </div>
          ) : permissionStatus === 'denied' ? (
            <div className="flex items-center space-x-1.5 text-rose-400 font-semibold">
              <BellOff className="w-4 h-4" />
              <span>Browser Push Notifications: <strong>Blocked in Browser Settings</strong></span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 text-amber-300 font-semibold">
              <AlertCircle className="w-4 h-4" />
              <span>Push Notifications Permission Required</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {permissionStatus !== 'granted' && (
            <button
              onClick={requestNotificationPermission}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold transition-all"
            >
              Enable Browser Alerts
            </button>
          )}

          <button
            onClick={sendTestNotification}
            className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{testNotificationSent ? 'Sent Test Alert!' : 'Test Alert'}</span>
          </button>
        </div>
      </div>

      {/* Quick Preset Timestamps */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Quick Preset Notification Timestamps:</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { hours: 48, label: '48h Before' },
            { hours: 24, label: '24h Before' },
            { hours: 6, label: '6h Before' },
            { hours: 1, label: '1h Final Warning' },
          ].map(preset => {
            const deadline = new Date(hackathon.submissionDeadline);
            const isPast = deadline.getTime() - preset.hours * 3600000 < Date.now();
            return (
              <button
                key={preset.hours}
                onClick={() => addPresetReminder(preset.hours)}
                disabled={isPast}
                className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 ${
                  isPast
                    ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                    : 'bg-slate-900/80 hover:bg-indigo-600/20 border-slate-800 hover:border-indigo-500/50 text-slate-200 hover:text-indigo-300'
                }`}
              >
                <Plus className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Timestamp Input Form */}
      <form onSubmit={addCustomReminder} className="space-y-2 pt-2 border-t border-slate-800/80">
        <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Add Custom Reminder Timestamp:</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            value={customLabel}
            onChange={e => setCustomLabel(e.target.value)}
            placeholder="e.g. Upload Demo Video & Code Freeze"
            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-500"
          />
          <input
            type="datetime-local"
            value={customTimestamp}
            onChange={e => setCustomTimestamp(e.target.value)}
            className="sm:col-span-5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 [color-scheme:dark]"
            required
          />
          <button
            type="submit"
            className="sm:col-span-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1 shadow-md shadow-indigo-600/30"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Configured Scheduled Timestamps List */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300">Scheduled Notification Timestamps ({reminders.length}):</span>
          <span className="text-[11px] text-slate-500">
            Deadline: {formatDateTimeString(hackathon.submissionDeadline)}
          </span>
        </div>

        {reminders.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center">
            <p className="text-xs text-slate-500">
              No push notifications configured yet. Click a quick preset above or pick a custom date & time to receive submission alerts!
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {reminders.map(rem => {
              const remTime = new Date(rem.date).getTime();
              const isPast = !isNaN(remTime) && remTime <= Date.now();

              return (
                <div
                  key={rem.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                    !rem.active
                      ? 'bg-slate-900/40 border-slate-800/50 opacity-60'
                      : isPast
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-start space-x-2.5 min-w-0">
                    <button
                      onClick={() => toggleReminderActive(rem.id)}
                      className={`mt-0.5 p-1 rounded-md transition-colors ${
                        rem.active ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-600'
                      }`}
                      title={rem.active ? 'Active (click to pause)' : 'Paused (click to activate)'}
                    >
                      <Bell className="w-3.5 h-3.5" />
                    </button>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{rem.label}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="font-mono">{formatDateTimeString(rem.date)}</span>
                        <span>•</span>
                        {isPast ? (
                          <span className="text-amber-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-amber-400" /> Triggered / Passed
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-semibold">Active Push Alert</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => toggleReminderActive(rem.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                        rem.active
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {rem.active ? 'ON' : 'PAUSED'}
                    </button>
                    <button
                      onClick={() => deleteReminder(rem.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="Delete reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
