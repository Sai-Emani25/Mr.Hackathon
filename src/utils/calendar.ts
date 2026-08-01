import { Hackathon, TrackedHackathon } from '../types';

/**
 * Generate iCalendar (.ics) content for a given hackathon's key milestones
 */
export function generateICSFileContent(hackathon: Hackathon, tracked?: TrackedHackathon): string {
  const now = new Date();
  const formatDateForICS = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const dtStamp = formatDateForICS(now.toISOString());
  const regClose = formatDateForICS(hackathon.registrationEndDate);
  const hackStart = formatDateForICS(hackathon.hackingStartDate);
  const deadline = formatDateForICS(hackathon.submissionDeadline);

  const cleanTitle = hackathon.title.replace(/,/g, '\\,');
  const cleanOverview = (hackathon.overview || '').replace(/\n/g, ' ').replace(/,/g, '\\,');

  const events = [
    `BEGIN:VEVENT
UID:reg-close-${hackathon.id}@mrhackathon.app
DTSTAMP:${dtStamp}
DTSTART:${regClose}
DTEND:${regClose}
SUMMARY:🚨 Registration Closes: ${cleanTitle}
DESCRIPTION:Registration closes today for ${cleanTitle}. Direct Link: ${hackathon.submissionUrl}\\nOverview: ${cleanOverview}
URL:${hackathon.submissionUrl}
STATUS:CONFIRMED
END:VEVENT`,

    `BEGIN:VEVENT
UID:hack-start-${hackathon.id}@mrhackathon.app
DTSTAMP:${dtStamp}
DTSTART:${hackStart}
DTEND:${hackStart}
SUMMARY:🚀 Hacking Begins: ${cleanTitle}
DESCRIPTION:Start building! ${cleanTitle}. Mode: ${hackathon.mode}. Platform: ${hackathon.platform}.
URL:${hackathon.submissionUrl}
STATUS:CONFIRMED
END:VEVENT`,

    `BEGIN:VEVENT
UID:deadline-${hackathon.id}@mrhackathon.app
DTSTAMP:${dtStamp}
DTSTART:${deadline}
DTEND:${deadline}
SUMMARY:🏆 SUBMISSION DEADLINE: ${cleanTitle}
DESCRIPTION:Final deadline to submit demo video, repo link, and project description for ${cleanTitle}. Prize Pool: ${hackathon.prizePoolFormatted}.
URL:${hackathon.submissionUrl}
STATUS:CONFIRMED
END:VEVENT`
  ];

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Mr. Hackathon//Hackathon Milestone Tracker//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
${events.join('\n')}
END:VCALENDAR`;
}

/**
 * Download a .ics file directly in the browser
 */
export function downloadICSFile(hackathon: Hackathon, tracked?: TrackedHackathon) {
  const content = generateICSFileContent(hackathon, tracked);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${hackathon.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-milestones.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate a Google Calendar Quick Add URL for submission deadline
 */
export function generateGoogleCalendarUrl(hackathon: Hackathon): string {
  const d = new Date(hackathon.submissionDeadline);
  const startTime = isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  const formatGCalDate = (isoStr: string) => isoStr.replace(/[-:]/g, '').split('.')[0] + 'Z';

  const startIso = formatGCalDate(startTime);
  const endD = new Date(d.getTime() + 3600000); // 1 hr duration
  const endIso = formatGCalDate(endD.toISOString());

  const title = encodeURIComponent(`🏆 Submission Deadline: ${hackathon.title}`);
  const details = encodeURIComponent(
    `Prize Pool: ${hackathon.prizePoolFormatted}\nPlatform: ${hackathon.platform}\nSubmission URL: ${hackathon.submissionUrl}\n\nTracked via Mr. Hackathon`
  );
  const location = encodeURIComponent(hackathon.mode === 'In-Person' ? hackathon.locationCity || 'In-Person' : 'Virtual / Online');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function getTimeRemaining(targetDateIso: string): TimeLeft {
  const total = Date.parse(targetDateIso) - Date.now();
  if (isNaN(total) || total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return { days, hours, minutes, seconds, isPast: false };
}

export function formatDateString(dateIsoOrYmd: string): string {
  const d = new Date(dateIsoOrYmd);
  if (isNaN(d.getTime())) return dateIsoOrYmd;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTimeString(dateIsoOrYmd: string): string {
  const d = new Date(dateIsoOrYmd);
  if (isNaN(d.getTime())) return dateIsoOrYmd;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
