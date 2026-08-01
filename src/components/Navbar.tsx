import React from 'react';
import { Compass, BookmarkCheck, Sparkles, MessageSquareCode, PlusCircle, Terminal, ShieldCheck, Zap } from 'lucide-react';

interface NavbarProps {
  activeTab: 'explore' | 'tracker' | 'copilot' | 'chat' | 'add';
  setActiveTab: (tab: 'explore' | 'tracker' | 'copilot' | 'chat' | 'add') => void;
  trackedCount: number;
  totalPrizeFormatted: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  trackedCount,
  totalPrizeFormatted,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Persona Identifier */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('explore')}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-emerald-500 p-[1.5px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10.5px] flex items-center justify-center">
                <Terminal className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-100 via-indigo-200 to-amber-300 bg-clip-text text-transparent">
                  Mr. Hackathon
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
                  AI Strategist Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                India & Global Virtual Hackathons, Tracker & AI Copilot
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              id="nav-explore-btn"
              onClick={() => setActiveTab('explore')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'explore'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Discover</span>
            </button>

            <button
              id="nav-tracker-btn"
              onClick={() => setActiveTab('tracker')}
              className={`relative flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'tracker'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookmarkCheck className="w-4 h-4 text-emerald-400" />
              <span>My Tracker</span>
              {trackedCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] rounded-full bg-emerald-500 text-slate-950 font-bold">
                  {trackedCount}
                </span>
              )}
            </button>

            <button
              id="nav-copilot-btn"
              onClick={() => setActiveTab('copilot')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'copilot'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>AI Copilot</span>
            </button>

            <button
              id="nav-chat-btn"
              onClick={() => setActiveTab('chat')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'chat'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <MessageSquareCode className="w-4 h-4 text-indigo-300" />
              <span>Ask Mr. Hackathon</span>
            </button>
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-3">
            <button
              id="add-custom-hackathon-btn"
              onClick={() => setActiveTab('add')}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Add Event</span>
            </button>

            {/* Total Prize Pool Badge */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Pool: <strong className="font-bold">{totalPrizeFormatted}</strong></span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('explore')}
            className={`flex flex-col items-center py-1 ${activeTab === 'explore' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Discover</span>
          </button>
          <button
            onClick={() => setActiveTab('tracker')}
            className={`flex flex-col items-center py-1 relative ${activeTab === 'tracker' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Tracker ({trackedCount})</span>
          </button>
          <button
            onClick={() => setActiveTab('copilot')}
            className={`flex flex-col items-center py-1 ${activeTab === 'copilot' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Copilot</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center py-1 ${activeTab === 'chat' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
          >
            <MessageSquareCode className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Ask AI</span>
          </button>
        </div>
      </div>
    </header>
  );
};
