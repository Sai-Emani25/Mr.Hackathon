import React, { useState, useEffect } from 'react';
import { Hackathon, TrackedHackathon } from './types';
import { INITIAL_HACKATHONS, INITIAL_TRACKED_ID_SET } from './data/hackathons';
import { Navbar } from './components/Navbar';
import { HackathonExplorer } from './components/HackathonExplorer';
import { HackathonTracker } from './components/HackathonTracker';
import { AICopilot } from './components/AICopilot';
import { AIChat } from './components/AIChat';
import { AddHackathonModal } from './components/AddHackathonModal';

const LOCAL_STORAGE_KEY_HACKATHONS = 'mr_hackathon_items_v1';
const LOCAL_STORAGE_KEY_TRACKED = 'mr_hackathon_tracked_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<'explore' | 'tracker' | 'copilot' | 'chat' | 'add'>('explore');

  // Load Hackathons state
  const [hackathons, setHackathons] = useState<Hackathon[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_HACKATHONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_HACKATHONS;
  });

  // Load Tracked Map state
  const [trackedMap, setTrackedMap] = useState<Record<string, TrackedHackathon>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_TRACKED);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    // Default tracked items
    const initialMap: Record<string, TrackedHackathon> = {};
    INITIAL_TRACKED_ID_SET.forEach(id => {
      initialMap[id] = {
        hackathonId: id,
        trackedAt: new Date().toISOString(),
        customNotes: 'Focusing on building high-speed MVP demo.',
        targetRole: 'Full-Stack Developer',
        stageProgress: {
          ideation: true,
          stackSelected: true,
          teamFormed: true,
          mvpBuilt: false,
          demoVideoDone: false,
          submitted: false,
        },
        reminders: [],
      };
    });
    return initialMap;
  });

  // Selected Hackathon for Copilot
  const [copilotHackathon, setCopilotHackathon] = useState<Hackathon | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_HACKATHONS, JSON.stringify(hackathons));
    } catch (e) {
      console.error(e);
    }
  }, [hackathons]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_TRACKED, JSON.stringify(trackedMap));
    } catch (e) {
      console.error(e);
    }
  }, [trackedMap]);

  // Track / Untrack toggle
  const handleToggleTrack = (hackathonId: string) => {
    setTrackedMap(prev => {
      const next = { ...prev };
      if (next[hackathonId]) {
        delete next[hackathonId];
      } else {
        next[hackathonId] = {
          hackathonId,
          trackedAt: new Date().toISOString(),
          customNotes: '',
          targetRole: 'Lead Engineer',
          stageProgress: {
            ideation: true,
            stackSelected: false,
            teamFormed: false,
            mvpBuilt: false,
            demoVideoDone: false,
            submitted: false,
          },
          reminders: [],
        };
      }
      return next;
    });
  };

  const handleUpdateTracked = (hackathonId: string, updated: Partial<TrackedHackathon>) => {
    setTrackedMap(prev => {
      if (!prev[hackathonId]) return prev;
      return {
        ...prev,
        [hackathonId]: {
          ...prev[hackathonId],
          ...updated,
        },
      };
    });
  };

  const handleRemoveTracked = (hackathonId: string) => {
    setTrackedMap(prev => {
      const next = { ...prev };
      delete next[hackathonId];
      return next;
    });
  };

  const handleAddCustomHackathon = (newHackathon: Hackathon) => {
    setHackathons(prev => [newHackathon, ...prev]);
    handleToggleTrack(newHackathon.id);
  };

  const handleOpenCopilotFor = (hackathon: Hackathon) => {
    setCopilotHackathon(hackathon);
    setActiveTab('copilot');
  };

  const trackedIdsSet = new Set(Object.keys(trackedMap));

  // Formatted Total Prize Pool
  const totalPrizeSum = hackathons.reduce((acc, h) => acc + h.prizePool, 0);
  const totalPrizeFormatted = `$${(totalPrizeSum / 1000).toFixed(0)}k+ USD`;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        trackedCount={trackedIdsSet.size}
        totalPrizeFormatted={totalPrizeFormatted}
      />

      {/* Tab Views */}
      <main>
        {activeTab === 'explore' && (
          <HackathonExplorer
            hackathons={hackathons}
            trackedIds={trackedIdsSet}
            onToggleTrack={handleToggleTrack}
            onOpenCopilotFor={handleOpenCopilotFor}
          />
        )}

        {activeTab === 'tracker' && (
          <HackathonTracker
            hackathons={hackathons}
            trackedMap={trackedMap}
            onUpdateTracked={handleUpdateTracked}
            onRemoveTracked={handleRemoveTracked}
            onOpenCopilotFor={handleOpenCopilotFor}
            onDiscoverMore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'copilot' && (
          <AICopilot
            hackathons={hackathons}
            initialHackathon={copilotHackathon}
          />
        )}

        {activeTab === 'chat' && <AIChat />}
      </main>

      {/* Add Custom Hackathon Modal */}
      <AddHackathonModal
        isOpen={activeTab === 'add'}
        onClose={() => setActiveTab('explore')}
        onAddHackathon={handleAddCustomHackathon}
      />
    </div>
  );
}
