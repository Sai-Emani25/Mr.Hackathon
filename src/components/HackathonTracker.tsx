import React, { useState, useEffect } from 'react';
import { Hackathon, TrackedHackathon, MilestoneProgress, ReminderNotification } from '../types';
import { getTimeRemaining, downloadICSFile, generateGoogleCalendarUrl, formatDateTimeString } from '../utils/calendar';
import { Reminders } from './Reminders';
import { BookmarkCheck, Calendar, Clock, CheckCircle2, Circle, Sparkles, Download, ExternalLink, Bell, Trash2, Edit3, ShieldAlert, ArrowRight, Trophy, CheckSquare, Plus } from 'lucide-react';
import confetti from 'canvas-confetti';

interface HackathonTrackerProps {
  hackathons: Hackathon[];
  trackedMap: Record<string, TrackedHackathon>;
  onUpdateTracked: (hackathonId: string, updated: Partial<TrackedHackathon>) => void;
  onRemoveTracked: (hackathonId: string) => void;
  onOpenCopilotFor: (hackathon: Hackathon) => void;
  onDiscoverMore: () => void;
}

export const HackathonTracker: React.FC<HackathonTrackerProps> = ({
  hackathons,
  trackedMap,
  onUpdateTracked,
  onRemoveTracked,
  onOpenCopilotFor,
  onDiscoverMore,
}) => {
  const [activeReminderHackathonId, setActiveReminderHackathonId] = useState<string | null>(null);

  // Real-time ticking timer trigger & notification checker
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);

      // Check if any active reminders have reached their timestamp
      const now = Date.now();
      Object.values(trackedMap).forEach(tracked => {
        if (!tracked.reminders || tracked.reminders.length === 0) return;
        const matchingHackathon = hackathons.find(h => h.id === tracked.hackathonId);
        if (!matchingHackathon) return;

        let modified = false;
        const updatedReminders = tracked.reminders.map(rem => {
          if (rem.active && !rem.triggered) {
            const remTime = new Date(rem.date).getTime();
            if (!isNaN(remTime) && remTime <= now) {
              modified = true;
              // Trigger Browser Notification if permitted
              if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                new Notification(`🚨 Submission Deadline Reminder: ${matchingHackathon.title}`, {
                  body: rem.label || `Deadline approaches: ${formatDateTimeString(matchingHackathon.submissionDeadline)}`,
                  icon: '/favicon.ico',
                });
              }
              return { ...rem, triggered: true };
            }
          }
          return rem;
        });

        if (modified) {
          onUpdateTracked(tracked.hackathonId, { reminders: updatedReminders });
        }
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [trackedMap, hackathons, onUpdateTracked]);

  // Filter hackathons that are in trackedMap
  const trackedHackathons = hackathons.filter(h => !!trackedMap[h.id]);

  const toggleMilestone = (hackathonId: string, stage: keyof MilestoneProgress) => {
    const current = trackedMap[hackathonId];
    if (!current) return;

    const newProgress = {
      ...current.stageProgress,
      [stage]: !current.stageProgress[stage],
    };

    onUpdateTracked(hackathonId, { stageProgress: newProgress });

    // If submitted completed, trigger confetti celebration!
    if (stage === 'submitted' && newProgress.submitted) {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899']
      });
    }
  };

  const updateNotes = (hackathonId: string, customNotes: string) => {
    onUpdateTracked(hackathonId, { customNotes });
  };

  const updateRole = (hackathonId: string, targetRole: string) => {
    onUpdateTracked(hackathonId, { targetRole });
  };

  // Calculate completion percentage for a tracked hackathon
  const getCompletionPercent = (progress?: MilestoneProgress) => {
    if (!progress) return 0;
    const stages: (keyof MilestoneProgress)[] = ['ideation', 'stackSelected', 'teamFormed', 'mvpBuilt', 'demoVideoDone', 'submitted'];
    const completed = stages.filter(s => progress[s]).length;
    return Math.round((completed / stages.length) * 100);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
              <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Milestone & Calendar Sync Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Tracked Hackathons</h1>
            <p className="text-xs text-slate-400 mt-1">
              Track key registration dates, submission deadlines, team roles, and milestone stage progress.
            </p>
          </div>

          {trackedHackathons.length > 0 && (
            <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-400">
                Tracking <strong className="text-emerald-400 font-bold">{trackedHackathons.length}</strong> events
              </span>
              <button
                onClick={onDiscoverMore}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-colors"
              >
                + Discover More
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {trackedHackathons.length === 0 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto my-12 shadow-xl">
            <BookmarkCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-200">No hackathons tracked yet</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Browse the discovery feed to save hackathons you want to compete in. You’ll be able to track deadlines, export `.ics` calendars, and structure submission checklists here.
            </p>
            <button
              onClick={onDiscoverMore}
              className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center space-x-2 shadow-lg shadow-indigo-600/30"
            >
              <span>Explore Active Hackathons</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tracked Cards List */}
        <div className="space-y-6">
          {trackedHackathons.map(hackathon => {
            const tracked = trackedMap[hackathon.id];
            const timeLeft = getTimeRemaining(hackathon.submissionDeadline);
            const completionPercent = getCompletionPercent(tracked?.stageProgress);

            return (
              <div
                key={hackathon.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xl transition-all space-y-5"
              >
                {/* Card Top Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        {hackathon.platform}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                        {hackathon.mode} ({hackathon.region})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        Prize: {hackathon.prizePoolFormatted}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-100">{hackathon.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1">{hackathon.tagline}</p>
                  </div>

                  {/* Countdown Timer Block */}
                  <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center space-x-4 min-w-[240px] justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center">
                        <Clock className="w-3 h-3 text-rose-400 mr-1" /> Time to Submission
                      </span>
                      {timeLeft.isPast ? (
                        <span className="text-rose-400 font-bold text-xs">Deadline Passed</span>
                      ) : (
                        <div className="flex items-center space-x-2 mt-0.5 font-mono text-sm font-bold text-indigo-300">
                          <span>{timeLeft.days}d</span>
                          <span>:</span>
                          <span>{String(timeLeft.hours).padStart(2, '0')}h</span>
                          <span>:</span>
                          <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>
                          <span>:</span>
                          <span className="text-amber-400">{String(timeLeft.seconds).padStart(2, '0')}s</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => onRemoveTracked(hackathon.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
                      title="Untrack event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-300 flex items-center">
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-400 mr-1.5" /> Stage Progress:
                    </span>
                    <strong className="text-emerald-400 font-mono">{completionPercent}% Complete</strong>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-amber-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                </div>

                {/* 6 Stage Checklist Items */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-2">
                  {[
                    { key: 'ideation', label: '1. Ideation' },
                    { key: 'stackSelected', label: '2. Tech Stack' },
                    { key: 'teamFormed', label: '3. Team Formed' },
                    { key: 'mvpBuilt', label: '4. MVP Built' },
                    { key: 'demoVideoDone', label: '5. Demo Video' },
                    { key: 'submitted', label: '6. Submitted!' },
                  ].map(stage => {
                    const isDone = tracked?.stageProgress?.[stage.key as keyof MilestoneProgress];
                    return (
                      <button
                        key={stage.key}
                        onClick={() => toggleMilestone(hackathon.id, stage.key as keyof MilestoneProgress)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center space-x-2 ${
                          isDone
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-semibold'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                        <span className="text-[11px] truncate">{stage.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Notes & Calendar Sync Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-800/80">
                  {/* Left: Target Role & Quick Notes */}
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex items-center space-x-2">
                      <label className="text-xs font-semibold text-slate-400 w-24">Target Role:</label>
                      <input
                        type="text"
                        value={tracked?.targetRole || ''}
                        onChange={e => updateRole(hackathon.id, e.target.value)}
                        placeholder="e.g. Lead AI Engineer / Full-Stack React"
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="flex items-start space-x-2">
                      <label className="text-xs font-semibold text-slate-400 w-24 pt-1.5">Project Notes:</label>
                      <textarea
                        value={tracked?.customNotes || ''}
                        onChange={e => updateNotes(hackathon.id, e.target.value)}
                        placeholder="Key ideas, sponsor API credentials, team contact info..."
                        rows={2}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                      />
                    </div>
                  </div>

                  {/* Right: Calendar Export & AI Strategy Actions */}
                  <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200 flex items-center">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 mr-1.5" /> Calendar & Reminders
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Deadline: {formatDateTimeString(hackathon.submissionDeadline)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Download .ICS */}
                      <button
                        onClick={() => downloadICSFile(hackathon, tracked)}
                        className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Export .ICS</span>
                      </button>

                      {/* Google Calendar Link */}
                      <a
                        href={generateGoogleCalendarUrl(hackathon)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Google Cal</span>
                      </a>
                    </div>

                    {/* Manage Push Notification Reminders Button */}
                    <button
                      onClick={() => setActiveReminderHackathonId(activeReminderHackathonId === hackathon.id ? null : hackathon.id)}
                      className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Bell className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        Push Reminders ({(tracked?.reminders || []).filter(r => r.active).length} Active)
                      </span>
                    </button>

                    {/* AI Strategy Button */}
                    <button
                      onClick={() => onOpenCopilotFor(hackathon)}
                      className="w-full py-2 bg-gradient-to-r from-amber-500/20 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      <span>Generate AI Tech Stack & Pitch</span>
                    </button>
                  </div>
                </div>

                {/* Expandable Push Reminders Panel */}
                {activeReminderHackathonId === hackathon.id && (
                  <div className="pt-3 border-t border-slate-800">
                    <Reminders
                      hackathon={hackathon}
                      tracked={tracked}
                      onUpdateReminders={(id, updatedReminders) => {
                        onUpdateTracked(id, { reminders: updatedReminders });
                      }}
                      isOpen={true}
                      onClose={() => setActiveReminderHackathonId(null)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
