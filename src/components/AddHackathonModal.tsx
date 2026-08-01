import React, { useState } from 'react';
import { Hackathon, PlatformType, ModeType, RegionType, DomainType, CostType } from '../types';
import { PlusCircle, X, Terminal, Globe, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AddHackathonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddHackathon: (newHackathon: Hackathon) => void;
}

export const AddHackathonModal: React.FC<AddHackathonModalProps> = ({
  isOpen,
  onClose,
  onAddHackathon,
}) => {
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('Devpost');
  const [mode, setMode] = useState<ModeType>('Virtual/Global');
  const [region, setRegion] = useState<RegionType>('Global');
  const [costType, setCostType] = useState<CostType>('Free');
  const [prizePoolFormatted, setPrizePoolFormatted] = useState('$10,000 USD');
  const [prizePool, setPrizePool] = useState<number>(10000);
  const [primaryCategory, setPrimaryCategory] = useState<DomainType>('AI/ML');
  const [techStackInput, setTechStackInput] = useState('React, Python, FastApi');
  const [submissionDeadline, setSubmissionDeadline] = useState('2026-08-30T23:59');
  const [overview, setOverview] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('https://devpost.com');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !problemStatement.trim()) return;

    const newHackathon: Hackathon = {
      id: `custom-${Date.now()}`,
      title,
      tagline: tagline || 'Custom user-tracked hackathon',
      platform,
      mode,
      region,
      costType,
      prizePool: Number(prizePool) || 0,
      prizePoolFormatted: prizePoolFormatted || `$${prizePool} USD`,
      primaryCategory,
      techStackTags: techStackInput.split(',').map(s => s.trim()).filter(Boolean),
      registrationStartDate: new Date().toISOString().split('T')[0],
      registrationEndDate: submissionDeadline.split('T')[0],
      hackingStartDate: new Date().toISOString().split('T')[0],
      submissionDeadline: new Date(submissionDeadline).toISOString(),
      sponsors: ['Community'],
      overview: overview || problemStatement,
      problemStatement,
      submissionUrl: submissionUrl || 'https://devpost.com',
      teamSize: '1-4 Members',
      status: 'Open',
      participantsCount: 1,
    };

    onAddHackathon(newHackathon);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase mb-1">
          <PlusCircle className="w-4 h-4" />
          <span>Manual Event Entry</span>
        </div>
        <h2 className="text-xl font-black text-slate-100">Add Custom Hackathon</h2>
        <p className="text-xs text-slate-400 mt-1">
          Add an internal university, corporate, or niche community hackathon to track milestones & launch AI copilot.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1">Hackathon Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Stanford AI Agent Challenge 2026"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Tagline / Short Summary</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              placeholder="e.g. Build multi-modal agents in 36 hours"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Platform</label>
              <select
                value={platform}
                onChange={e => setPlatform(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Devpost">Devpost</option>
                <option value="Unstop">Unstop</option>
                <option value="Hack2skill">Hack2skill</option>
                <option value="MLH">MLH</option>
                <option value="DoraHacks">DoraHacks</option>
                <option value="ETHGlobal">ETHGlobal</option>
                <option value="Kaggle">Kaggle</option>
                <option value="Taikai">Taikai</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Primary Domain</label>
              <select
                value={primaryCategory}
                onChange={e => setPrimaryCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="AI/ML">AI/ML</option>
                <option value="Web3">Web3</option>
                <option value="FinTech">FinTech</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Cloud/DevOps">Cloud/DevOps</option>
                <option value="HealthTech">HealthTech</option>
                <option value="Gaming">Gaming</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Mode</label>
              <select
                value={mode}
                onChange={e => setMode(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Virtual/Global">Virtual/Global</option>
                <option value="In-Person">In-Person</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Prize Pool ($ USD)</label>
              <input
                type="number"
                value={prizePool}
                onChange={e => {
                  const val = Number(e.target.value);
                  setPrizePool(val);
                  setPrizePoolFormatted(`$${val.toLocaleString()} USD`);
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Submission Deadline *</label>
            <input
              type="datetime-local"
              required
              value={submissionDeadline}
              onChange={e => setSubmissionDeadline(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Tech Stack Tags (Comma separated)</label>
            <input
              type="text"
              value={techStackInput}
              onChange={e => setTechStackInput(e.target.value)}
              placeholder="e.g. Gemini 3, React, Node.js, Tailwind"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Problem Statement / Theme Brief *</label>
            <textarea
              required
              value={problemStatement}
              onChange={e => setProblemStatement(e.target.value)}
              rows={3}
              placeholder="Describe the challenge rules, problem to solve, or target problem statement..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors"
            >
              Add to Feed & Track
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
