import React, { useState, useMemo } from 'react';
import { Hackathon, FilterState, PlatformType, RegionType, DomainType, ModeType, CostType, HackathonStatus } from '../types';
import { getTimeRemaining, formatDateString, formatDateTimeString } from '../utils/calendar';
import { Search, Filter, Sparkles, ExternalLink, BookmarkPlus, BookmarkCheck, Trophy, Globe, MapPin, Users, Calendar, DollarSign, Tag, Clock, Grid, ListFilter, ArrowUpDown, ChevronRight, X, ShieldAlert, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

interface HackathonExplorerProps {
  hackathons: Hackathon[];
  trackedIds: Set<string>;
  onToggleTrack: (hackathonId: string) => void;
  onOpenCopilotFor: (hackathon: Hackathon) => void;
}

const PLATFORMS: (PlatformType | 'All')[] = ['All', 'Devpost', 'Unstop', 'Hack2skill', 'MLH', 'DoraHacks', 'ETHGlobal', 'Kaggle', 'Taikai'];
const DOMAINS: (DomainType | 'All')[] = ['All', 'AI/ML', 'Web3', 'FinTech', 'Cybersecurity', 'Cloud/DevOps', 'Open Source', 'HealthTech', 'Gaming', 'Mobile', 'Social Impact'];
const REGIONS: (RegionType | 'All')[] = ['All', 'India', 'Global', 'Asia Pacific'];
const MODES: (ModeType | 'All')[] = ['All', 'Virtual/Global', 'In-Person', 'Hybrid'];

export const HackathonExplorer: React.FC<HackathonExplorerProps> = ({
  hackathons,
  trackedIds,
  onToggleTrack,
  onOpenCopilotFor,
}) => {
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    mode: 'All',
    region: 'All',
    domain: 'All',
    platform: 'All',
    costType: 'All',
    status: 'All',
    minPrizePool: 0,
    sortBy: 'deadline',
  });

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedHackathon, setSelectedHackathon] = useState<Hackathon | null>(null);

  // Quick Preset Filters
  const applyPreset = (presetName: string) => {
    if (presetName === 'ai') {
      setFilters(prev => ({ ...prev, domain: 'AI/ML', searchQuery: '' }));
    } else if (presetName === 'high-prize') {
      setFilters(prev => ({ ...prev, minPrizePool: 50000, sortBy: 'prize', searchQuery: '' }));
    } else if (presetName === 'virtual') {
      setFilters(prev => ({ ...prev, mode: 'Virtual/Global', searchQuery: '' }));
    } else if (presetName === 'ending-soon') {
      setFilters(prev => ({ ...prev, status: 'Ending Soon', sortBy: 'deadline', searchQuery: '' }));
    } else if (presetName === 'reset') {
      setFilters({
        searchQuery: '',
        mode: 'All',
        region: 'All',
        domain: 'All',
        platform: 'All',
        costType: 'All',
        status: 'All',
        minPrizePool: 0,
        sortBy: 'deadline',
      });
    }
  };

  // Filter & Sort Logic
  const filteredHackathons = useMemo(() => {
    return hackathons.filter(h => {
      // Search
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matchesTitle = h.title.toLowerCase().includes(q);
        const matchesTagline = h.tagline.toLowerCase().includes(q);
        const matchesOverview = h.overview.toLowerCase().includes(q);
        const matchesPlatform = h.platform.toLowerCase().includes(q);
        const matchesTech = h.techStackTags.some(t => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesTagline && !matchesOverview && !matchesPlatform && !matchesTech) {
          return false;
        }
      }

      // Platform
      if (filters.platform !== 'All' && h.platform !== filters.platform) return false;

      // Mode
      if (filters.mode !== 'All' && h.mode !== filters.mode) return false;

      // Region
      if (filters.region !== 'All' && h.region !== filters.region) return false;

      // Domain
      if (filters.domain !== 'All' && h.primaryCategory !== filters.domain) return false;

      // Cost
      if (filters.costType !== 'All' && h.costType !== filters.costType) return false;

      // Status
      if (filters.status !== 'All' && h.status !== filters.status) return false;

      // Min Prize
      if (filters.minPrizePool > 0 && h.prizePool < filters.minPrizePool) return false;

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'prize') {
        return b.prizePool - a.prizePool;
      }
      if (filters.sortBy === 'deadline') {
        return new Date(a.submissionDeadline).getTime() - new Date(b.submissionDeadline).getTime();
      }
      if (filters.sortBy === 'popularity') {
        return (b.participantsCount || 0) - (a.participantsCount || 0);
      }
      return a.title.localeCompare(b.title);
    });
  }, [hackathons, filters]);

  // Aggregate Stats
  const totalPrizePoolSum = useMemo(() => {
    return hackathons.reduce((acc, h) => acc + h.prizePool, 0);
  }, [hackathons]);

  const endingSoonCount = useMemo(() => {
    return hackathons.filter(h => h.status === 'Ending Soon' || h.status === 'Open').length;
  }, [hackathons]);

  const handleTrackClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isCurrentlyTracked = trackedIds.has(id);
    onToggleTrack(id);
    if (!isCurrentlyTracked) {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#6366f1', '#f59e0b']
      });
    }
  };

  return (
    <div className="space-[#0b0f19] min-h-screen text-slate-100 pb-16">
      {/* Hero & Quick Aggregate Banner */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-[#0b0f19] border-b border-slate-800/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>India & Global Virtual Hackathons • Devpost, Unstop, Hack2skill, DoraHacks & More</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Discover Hackathons in India & Online Worldwide
              </h1>
              <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
                Curated exclusively for hackathons in India and virtual/online events around the globe. Track deadlines, export milestones, and generate winning AI pitches with Mr. Hackathon.
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
                <span className="text-[11px] font-medium text-slate-400 block">Total Hackathons</span>
                <span className="text-xl font-black text-slate-100">{hackathons.length} Active</span>
              </div>
              <div className="bg-slate-900/90 border border-amber-500/20 p-3 rounded-xl">
                <span className="text-[11px] font-medium text-amber-400/80 block">Aggregated Prize Pool</span>
                <span className="text-xl font-black text-amber-400">${(totalPrizePoolSum / 1000).toFixed(0)}k+ USD</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/20 p-3 rounded-xl col-span-2 sm:col-span-1">
                <span className="text-[11px] font-medium text-emerald-400/80 block">Active / Open</span>
                <span className="text-xl font-black text-emerald-400">{endingSoonCount} Events</span>
              </div>
            </div>
          </div>

          {/* Quick AI Prompt Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800/60">
            <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 mr-1" /> Quick Filters:
            </span>
            <button
              onClick={() => applyPreset('ai')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.domain === 'AI/ML'
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              🤖 AI & ML
            </button>
            <button
              onClick={() => applyPreset('high-prize')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.minPrizePool >= 50000
                  ? 'bg-amber-600 border-amber-500 text-white'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              💰 High Prize Pool (&gt;$50k)
            </button>
            <button
              onClick={() => applyPreset('virtual')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.mode === 'Virtual/Global'
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              🌍 Virtual / Global
            </button>
            <button
              onClick={() => applyPreset('ending-soon')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.status === 'Ending Soon'
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              ⌛ Ending Soon
            </button>
            {(filters.domain !== 'All' || filters.platform !== 'All' || filters.region !== 'All' || filters.minPrizePool > 0 || filters.searchQuery !== '') && (
              <button
                onClick={() => applyPreset('reset')}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-rose-400 border border-slate-700 hover:bg-slate-700 flex items-center"
              >
                <X className="w-3 h-3 mr-1" /> Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Filter & Explorer Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Search & Comprehensive Filters Panel */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="search-hackathons-input"
                type="text"
                value={filters.searchQuery}
                onChange={e => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Search hackathons, stacks (e.g. Gemini, Solidity, Docker)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {filters.searchQuery && (
                <button
                  onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Platform Select */}
            <div className="md:col-span-2">
              <select
                id="platform-filter-select"
                value={filters.platform}
                onChange={e => setFilters(prev => ({ ...prev, platform: e.target.value as any }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Platforms</option>
                {PLATFORMS.filter(p => p !== 'All').map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Domain Select */}
            <div className="md:col-span-2">
              <select
                id="domain-filter-select"
                value={filters.domain}
                onChange={e => setFilters(prev => ({ ...prev, domain: e.target.value as any }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Domains</option>
                {DOMAINS.filter(d => d !== 'All').map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <div className="md:col-span-3 flex items-center space-x-2">
              <div className="relative flex-1">
                <select
                  id="sort-filter-select"
                  value={filters.sortBy}
                  onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="deadline">Sort: Deadline (Nearest First)</option>
                  <option value="prize">Sort: Prize Pool (Highest First)</option>
                  <option value="popularity">Sort: Most Participants</option>
                  <option value="title">Sort: Alphabetical (A-Z)</option>
                </select>
              </div>

              {/* View Switcher */}
              <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1">
                <button
                  id="view-grid-btn"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-slate-800 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
                  title="Grid View"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  id="view-table-btn"
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-slate-800 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
                  title="Table View"
                >
                  <ListFilter className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Filters Bar: Region, Mode, Cost */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-400 font-semibold flex items-center">
                <Globe className="w-3.5 h-3.5 mr-1 text-indigo-400" /> Region:
              </span>
              <div className="flex flex-wrap gap-1">
                {REGIONS.map(r => (
                  <button
                    key={r}
                    onClick={() => setFilters(prev => ({ ...prev, region: r }))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      filters.region === r
                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Cost selector */}
              <div className="flex items-center space-x-1.5">
                <span className="text-slate-400 font-semibold">Cost:</span>
                <select
                  value={filters.costType}
                  onChange={e => setFilters(prev => ({ ...prev, costType: e.target.value as any }))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="All">All Costs</option>
                  <option value="Free">Free Only</option>
                  <option value="Paid">Paid Only</option>
                </select>
              </div>

              {/* Status selector */}
              <div className="flex items-center space-x-1.5">
                <span className="text-slate-400 font-semibold">Status:</span>
                <select
                  value={filters.status}
                  onChange={e => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Ending Soon">Ending Soon</option>
                  <option value="Hacking Active">Hacking Active</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-medium text-slate-400">
            Showing <strong className="text-slate-200">{filteredHackathons.length}</strong> of {hackathons.length} hackathons
          </p>
          {trackedIds.size > 0 && (
            <span className="text-xs font-semibold text-emerald-400 flex items-center">
              <BookmarkCheck className="w-3.5 h-3.5 mr-1" /> {trackedIds.size} saved to tracker
            </span>
          )}
        </div>

        {/* Empty state */}
        {filteredHackathons.length === 0 && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto my-12">
            <ShieldAlert className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-200">No hackathons match your filters</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Try resetting your search query, adjusting minimum prize threshold, or changing region preferences.
            </p>
            <button
              onClick={() => applyPreset('reset')}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* GRID VIEW */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredHackathons.map(hackathon => {
              const isTracked = trackedIds.has(hackathon.id);
              const timeLeft = getTimeRemaining(hackathon.submissionDeadline);

              return (
                <div
                  key={hackathon.id}
                  className={`group relative bg-slate-900/90 hover:bg-slate-900 border rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/5 ${
                    hackathon.isFeatured
                      ? 'border-indigo-500/40 ring-1 ring-indigo-500/20'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Card Banner / Header image or gradient */}
                  <div className="relative h-32 w-full overflow-hidden bg-slate-950">
                    {hackathon.bannerUrl ? (
                      <img
                        src={hackathon.bannerUrl}
                        alt={hackathon.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      {/* Platform Tag */}
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-950/80 text-indigo-300 border border-slate-700/80 backdrop-blur-sm">
                        {hackathon.platform}
                      </span>

                      {/* Track Button */}
                      <button
                        onClick={e => handleTrackClick(hackathon.id, e)}
                        className={`p-1.5 rounded-full backdrop-blur-md transition-all ${
                          isTracked
                            ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 font-bold'
                            : 'bg-slate-950/80 text-slate-300 hover:text-amber-400 border border-slate-700'
                        }`}
                        title={isTracked ? 'Tracked! Click to untrack' : 'Track Hackathon'}
                      >
                        {isTracked ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Mode & Region pill */}
                    <div className="absolute bottom-2 left-3 flex items-center space-x-2 text-[10px] font-semibold text-slate-300">
                      <span className="flex items-center px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-800">
                        <Globe className="w-3 h-3 mr-1 text-emerald-400" />
                        {hackathon.mode}
                      </span>
                      <span className="flex items-center px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-800">
                        <MapPin className="w-3 h-3 mr-1 text-indigo-400" />
                        {hackathon.region}
                      </span>
                    </div>
                  </div>

                  {/* Card Main Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Title & Tagline */}
                      <h3
                        onClick={() => setSelectedHackathon(hackathon)}
                        className="font-bold text-base text-slate-100 hover:text-indigo-400 transition-colors cursor-pointer line-clamp-1"
                      >
                        {hackathon.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {hackathon.tagline}
                      </p>

                      {/* Tech Stack Tags */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] font-semibold">
                          {hackathon.primaryCategory}
                        </span>
                        {hackathon.techStackTags.slice(0, 3).map(tag => (
                          <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px]">
                            {tag}
                          </span>
                        ))}
                        {hackathon.techStackTags.length > 3 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[10px]">
                            +{hackathon.techStackTags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Prize & Countdown Bar */}
                    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center font-medium">
                          <Trophy className="w-3.5 h-3.5 text-amber-400 mr-1" /> Prize Pool:
                        </span>
                        <strong className="text-amber-300 font-bold">{hackathon.prizePoolFormatted}</strong>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-800/60">
                        <span className="text-slate-400 flex items-center font-medium">
                          <Clock className="w-3.5 h-3.5 text-rose-400 mr-1" /> Deadline:
                        </span>
                        {timeLeft.isPast ? (
                          <span className="text-rose-400 font-bold">Passed</span>
                        ) : (
                          <span className="text-slate-200 font-mono text-[11px]">
                            <strong className="text-indigo-400">{timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="pt-2 flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedHackathon(hackathon)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center space-x-1"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>

                      <button
                        onClick={() => onOpenCopilotFor(hackathon)}
                        className="flex-1 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>AI Strategy</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TABLE VIEW */}
        {viewMode === 'table' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Hackathon</th>
                  <th className="py-3.5 px-3">Platform</th>
                  <th className="py-3.5 px-3">Mode/Region</th>
                  <th className="py-3.5 px-3">Domain</th>
                  <th className="py-3.5 px-3">Prize Pool</th>
                  <th className="py-3.5 px-3">Deadline</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredHackathons.map(hackathon => {
                  const isTracked = trackedIds.has(hackathon.id);
                  const timeLeft = getTimeRemaining(hackathon.submissionDeadline);

                  return (
                    <tr key={hackathon.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-100">
                        <div
                          onClick={() => setSelectedHackathon(hackathon)}
                          className="hover:text-indigo-400 cursor-pointer line-clamp-1 max-w-xs"
                        >
                          {hackathon.title}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-1 font-normal mt-0.5">
                          {hackathon.tagline}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-bold text-indigo-300">
                          {hackathon.platform}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-[11px] font-medium text-slate-200">{hackathon.mode}</div>
                        <div className="text-[10px] text-slate-400">{hackathon.region}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-[10px] font-medium border border-indigo-500/20">
                          {hackathon.primaryCategory}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-amber-300">
                        {hackathon.prizePoolFormatted}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">
                        {timeLeft.isPast ? (
                          <span className="text-rose-400 font-bold">Passed</span>
                        ) : (
                          <span className="text-indigo-300 font-bold">
                            {timeLeft.days}d {timeLeft.hours}h left
                          </span>
                        )}
                        <div className="text-[10px] text-slate-500">
                          {formatDateString(hackathon.submissionDeadline)}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={e => handleTrackClick(hackathon.id, e)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            isTracked
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          {isTracked ? 'Tracked ✓' : '+ Track'}
                        </button>
                        <button
                          onClick={() => onOpenCopilotFor(hackathon)}
                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold transition-all inline-flex items-center space-x-1"
                        >
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span>Copilot</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedHackathon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
            <button
              onClick={() => setSelectedHackathon(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div className="flex items-start space-x-3 pr-10">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                {selectedHackathon.platform}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                {selectedHackathon.mode} ({selectedHackathon.region})
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-100 mt-3">{selectedHackathon.title}</h2>
            <p className="text-sm text-slate-300 font-medium mt-1">{selectedHackathon.tagline}</p>

            {/* Prize and dates banner */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5 p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Prize Pool</span>
                <span className="text-base font-black text-amber-400">{selectedHackathon.prizePoolFormatted}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Submission Deadline</span>
                <span className="text-xs font-bold text-indigo-300">{formatDateTimeString(selectedHackathon.submissionDeadline)}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Allowed Team Size</span>
                <span className="text-xs font-bold text-slate-200">{selectedHackathon.teamSize}</span>
              </div>
            </div>

            {/* Problem statement / Overview */}
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div>
                <h4 className="font-bold text-slate-100 text-sm mb-1 text-indigo-400 flex items-center">
                  <Tag className="w-4 h-4 mr-1.5" /> Problem Statement & Theme
                </h4>
                <p className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-slate-300">
                  {selectedHackathon.problemStatement}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 text-sm mb-1 text-emerald-400 flex items-center">
                  <Globe className="w-4 h-4 mr-1.5" /> Overview & Objectives
                </h4>
                <p className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-slate-300">
                  {selectedHackathon.overview}
                </p>
              </div>

              {/* Tech Stack Tags */}
              <div>
                <h4 className="font-bold text-slate-100 text-sm mb-2 text-slate-300">Target Tech Tags</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedHackathon.techStackTags.map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sponsors */}
              {selectedHackathon.sponsors.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-100 text-sm mb-1.5 text-slate-300">Sponsors & Partners</h4>
                  <p className="text-slate-400">{selectedHackathon.sponsors.join(', ')}</p>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={selectedHackathon.submissionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center space-x-1.5"
              >
                <span>Visit Official Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    onToggleTrack(selectedHackathon.id);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    trackedIds.has(selectedHackathon.id)
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {trackedIds.has(selectedHackathon.id) ? 'Tracked ✓' : '+ Add to Tracker'}
                </button>

                <button
                  onClick={() => {
                    const h = selectedHackathon;
                    setSelectedHackathon(null);
                    onOpenCopilotFor(h);
                  }}
                  className="px-4 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-400 transition-colors inline-flex items-center space-x-1"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Launch AI Strategy</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
