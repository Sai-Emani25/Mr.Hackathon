import React, { useState } from 'react';
import { Hackathon } from '../types';
import { Sparkles, Code2, Users, FileText, Lightbulb, Copy, Check, Loader2, ArrowRight, RefreshCw, Send, Terminal, Zap, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AICopilotProps {
  hackathons: Hackathon[];
  initialHackathon?: Hackathon | null;
}

export const AICopilot: React.FC<AICopilotProps> = ({
  hackathons,
  initialHackathon,
}) => {
  const [activeTool, setActiveTool] = useState<'problem' | 'stack' | 'pitch' | 'team' | 'ideas'>('problem');

  // Input states
  const [selectedHackathonId, setSelectedHackathonId] = useState<string>(initialHackathon?.id || hackathons[0]?.id || '');
  const [customProblem, setCustomProblem] = useState<string>(initialHackathon?.problemStatement || hackathons[0]?.problemStatement || '');
  const [customDomain, setCustomDomain] = useState<string>(initialHackathon?.primaryCategory || 'AI/ML');
  const [preferredStack, setPreferredStack] = useState<string>('React, Node.js, Gemini API');

  // Output states
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copilotOutput, setCopilotOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Sync when selected hackathon dropdown changes
  const handleHackathonSelectChange = (id: string) => {
    setSelectedHackathonId(id);
    const found = hackathons.find(h => h.id === id);
    if (found) {
      setCustomProblem(found.problemStatement);
      setCustomDomain(found.primaryCategory);
    }
  };

  const handleRunCopilot = async () => {
    setLoading(true);
    setErrorMsg(null);
    setCopilotOutput(null);

    const targetHackathon = hackathons.find(h => h.id === selectedHackathonId);
    const hackathonName = targetHackathon?.title || 'Global Innovation Hackathon';

    let modeParam = 'analyze-problem';
    if (activeTool === 'stack') modeParam = 'recommend-stack';
    if (activeTool === 'pitch') modeParam = 'generate-pitch';
    if (activeTool === 'team') modeParam = 'team-strategy';
    if (activeTool === 'ideas') modeParam = 'brainstorm-ideas';

    try {
      const res = await fetch('/api/gemini/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: modeParam,
          hackathonName,
          domain: customDomain,
          problemStatement: customProblem,
          preferredStack,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with Mr. Hackathon AI Copilot');
      }

      setCopilotOutput(data.result);
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#f59e0b', '#6366f1', '#10b981']
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error executing AI copilot strategy.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyOutput = () => {
    if (!copilotOutput) return;
    navigator.clipboard.writeText(copilotOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper renderer to parse JSON or text outputs nicely
  const renderCopilotResponse = (text: string) => {
    try {
      const parsed = JSON.parse(text);

      if (activeTool === 'problem') {
        return (
          <div className="space-y-4 text-xs">
            {parsed.coreProblem && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-indigo-400 text-sm mb-2">🎯 Core Pain Points to Solve</h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  {Array.isArray(parsed.coreProblem) ? parsed.coreProblem.map((p: string, i: number) => <li key={i}>{p}</li>) : <li>{parsed.coreProblem}</li>}
                </ul>
              </div>
            )}

            {parsed.targetUserPersona && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-emerald-400 text-sm mb-1">👤 Target User Persona</h4>
                <p className="text-slate-300 leading-relaxed">{parsed.targetUserPersona}</p>
              </div>
            )}

            {parsed.essentialMVPFeatures && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-amber-400 text-sm mb-2">⚡ Essential 48-Hour MVP Features</h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  {Array.isArray(parsed.essentialMVPFeatures) ? parsed.essentialMVPFeatures.map((f: string, i: number) => <li key={i}>{f}</li>) : <li>{parsed.essentialMVPFeatures}</li>}
                </ul>
              </div>
            )}

            {parsed.edgeCasesPitfalls && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-rose-400 text-sm mb-2">⚠️ Pitfalls & Edge Cases to Guard Against</h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  {Array.isArray(parsed.edgeCasesPitfalls) ? parsed.edgeCasesPitfalls.map((e: string, i: number) => <li key={i}>{e}</li>) : <li>{parsed.edgeCasesPitfalls}</li>}
                </ul>
              </div>
            )}

            {parsed.winningScoreStrategy && (
              <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30">
                <h4 className="font-bold text-amber-300 text-sm mb-1">🏆 Judges WOW Factor & Score Strategy</h4>
                <p className="text-slate-200 leading-relaxed">{parsed.winningScoreStrategy}</p>
              </div>
            )}
          </div>
        );
      }

      if (activeTool === 'stack') {
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1">Frontend</span>
                <p className="font-bold text-slate-100">{parsed.frontend || 'React + Tailwind CSS + Vite'}</p>
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">Backend</span>
                <p className="font-bold text-slate-100">{parsed.backend || 'Express / Node.js API'}</p>
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-amber-400 block mb-1">AI / ML SDKs</span>
                <p className="font-bold text-slate-100">{parsed.aiModelsSDKs || 'Gemini 3.6 Flash @google/genai'}</p>
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-purple-400 block mb-1">Database & Storage</span>
                <p className="font-bold text-slate-100">{parsed.databaseStorage || 'PostgreSQL / Firestore'}</p>
              </div>
            </div>

            {parsed.winningRationale && (
              <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30">
                <h4 className="font-bold text-indigo-300 text-sm mb-1">💡 Architecture Rationale</h4>
                <p className="text-slate-200 leading-relaxed">{parsed.winningRationale}</p>
              </div>
            )}
          </div>
        );
      }

      if (activeTool === 'pitch') {
        return (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30">
              <span className="text-[10px] uppercase font-bold text-amber-400 block">Project Title & Catchy Tagline</span>
              <h3 className="text-lg font-black text-slate-100 mt-1">{parsed.projectName || 'Project Title'}</h3>
              <p className="text-indigo-300 font-semibold italic mt-0.5">{parsed.tagline}</p>
            </div>

            {parsed.solutionOverview && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-emerald-400 text-sm mb-1">🚀 Solution Overview</h4>
                <p className="text-slate-300 leading-relaxed">{parsed.solutionOverview}</p>
              </div>
            )}

            {parsed.readmeMarkdown && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-indigo-400 text-sm mb-2">📄 Devpost / Unstop README Code (Markdown)</h4>
                <pre className="bg-slate-900 p-3 rounded-lg overflow-x-auto text-[11px] font-mono text-slate-300 whitespace-pre-wrap border border-slate-800">
                  {parsed.readmeMarkdown}
                </pre>
              </div>
            )}

            {parsed.demoScript && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-amber-400 text-sm mb-1">🎥 2-Minute Demo Video Script</h4>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line">{parsed.demoScript}</p>
              </div>
            )}
          </div>
        );
      }

      return (
        <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      );
    } catch {
      // Raw Markdown output
      return (
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
          {text}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="pb-6 border-b border-slate-800">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>AI Innovation Strategist & Copilot</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Strategic Hackathon Copilot</h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Analyze problem statements, generate optimal tech stack architectures, outline 48-hour team timelines, and write winning Devpost pitch readmes with Gemini AI.
          </p>
        </div>

        {/* Tool Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTool('problem')}
            className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTool === 'problem'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-4 h-4 text-indigo-300" />
            <span>Problem Analyzer</span>
          </button>

          <button
            onClick={() => setActiveTool('stack')}
            className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTool === 'stack'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Code2 className="w-4 h-4 text-emerald-300" />
            <span>Tech Stack Architect</span>
          </button>

          <button
            onClick={() => setActiveTool('pitch')}
            className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTool === 'pitch'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Winning Pitch Generator</span>
          </button>

          <button
            onClick={() => setActiveTool('team')}
            className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTool === 'team'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-4 h-4 text-purple-300" />
            <span>Team & Timeline</span>
          </button>

          <button
            onClick={() => setActiveTool('ideas')}
            className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTool === 'ideas'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span>Idea Brainstormer</span>
          </button>
        </div>

        {/* Main Interface Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form Panel */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center">
              <Terminal className="w-4 h-4 text-amber-400 mr-2" /> Select or Input Context
            </h3>

            {/* Select Event Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Load from Active Hackathon:
              </label>
              <select
                value={selectedHackathonId}
                onChange={e => handleHackathonSelectChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {hackathons.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.title} ({h.platform})
                  </option>
                ))}
              </select>
            </div>

            {/* Category / Domain */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Domain / Theme:</label>
              <input
                type="text"
                value={customDomain}
                onChange={e => setCustomDomain(e.target.value)}
                placeholder="e.g. AI/ML, FinTech, Web3, HealthTech"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Problem Statement Text Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Problem Statement / Project Concept:
              </label>
              <textarea
                value={customProblem}
                onChange={e => setCustomProblem(e.target.value)}
                rows={5}
                placeholder="Paste the problem statement or your project idea summary here..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              />
            </div>

            {/* Preferred Tech Stack Hints (if stack or pitch tool) */}
            {(activeTool === 'stack' || activeTool === 'pitch') && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Preferred Tech Preferences (Optional):
                </label>
                <input
                  type="text"
                  value={preferredStack}
                  onChange={e => setPreferredStack(e.target.value)}
                  placeholder="e.g. React, Gemini 3, Python, Supabase"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {/* Run Button */}
            <button
              disabled={loading || !customProblem.trim()}
              onClick={handleRunCopilot}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Mr. Hackathon AI Thinking...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-slate-950" />
                  <span>Generate Strategy Analysis</span>
                </>
              )}
            </button>
          </div>

          {/* Right Results Panel */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl min-h-[420px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100 flex items-center">
                  <Sparkles className="w-4 h-4 text-amber-400 mr-2" /> AI Copilot Output
                </h3>

                {copilotOutput && (
                  <button
                    onClick={handleCopyOutput}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copied ? 'Copied!' : 'Copy Strategy'}</span>
                  </button>
                )}
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl text-rose-300 text-xs flex items-start space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Execution Error</p>
                    <p className="mt-0.5 text-rose-400">{errorMsg}</p>
                  </div>
                </div>
              )}

              {/* Initial placeholder state */}
              {!copilotOutput && !loading && !errorMsg && (
                <div className="py-16 text-center space-y-3 text-slate-500">
                  <Sparkles className="w-10 h-10 mx-auto text-slate-700 animate-pulse" />
                  <p className="text-xs font-medium max-w-sm mx-auto">
                    Select an active hackathon or paste a problem statement on the left, then click <strong>Generate Strategy Analysis</strong>.
                  </p>
                </div>
              )}

              {/* Loading State Skeleton */}
              {loading && (
                <div className="space-y-4 py-8">
                  <div className="flex items-center space-x-3 text-xs text-amber-400 font-bold animate-pulse">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing problem metrics & drafting winning architecture...</span>
                  </div>
                  <div className="h-20 bg-slate-950 rounded-xl animate-pulse" />
                  <div className="h-32 bg-slate-950 rounded-xl animate-pulse" />
                </div>
              )}

              {/* Render Copilot Output */}
              {copilotOutput && renderCopilotResponse(copilotOutput)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
