import React from 'react';
import { CircleDot, Pause, Play, ScanFace, Square } from 'lucide-react';
import { NavTab, ProductContext } from '../types/crowdsense';
import { CONTEXT_CONFIGS } from '../utils/simulator';

interface TopBarProps {
  context: ProductContext;
  onContextChange: (ctx: ProductContext) => void;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isStreaming: boolean;
  onToggleStream: () => void;
  sessionActive: boolean;
  sessionSeconds: number;
  onStartSession: () => void;
  onEndSession: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'reports', label: 'Reports' },
  { id: 'upscaler', label: 'Upscaler' },
];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  context,
  onContextChange,
  activeTab,
  onTabChange,
  isStreaming,
  onToggleStream,
  sessionActive,
  sessionSeconds,
  onStartSession,
  onEndSession,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080B12]/95 backdrop-blur-sm">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand + Tabs */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <ScanFace className="w-5 h-5 text-cyan-400" />
            <span className="font-semibold text-white text-sm tracking-tight">
              CrowdSense
            </span>
          </div>

          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white/[0.08] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Preset + Session Control + Stream Pause */}
        <div className="flex items-center gap-2.5">
          <select
            value={context}
            onChange={(e) => onContextChange(e.target.value as ProductContext)}
            className="hidden sm:block bg-[#0E131F] border border-white/[0.1] rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
          >
            {(['s4', 'marketing', 'edusphere'] as ProductContext[]).map((ctx) => (
              <option key={ctx} value={ctx}>
                {CONTEXT_CONFIGS[ctx].shortName}
              </option>
            ))}
          </select>

          {sessionActive ? (
            <button
              onClick={onEndSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-rose-500/15 border border-rose-500/40 text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>End Session</span>
              <span className="font-mono text-[11px] opacity-85">
                {formatDuration(sessionSeconds)}
              </span>
            </button>
          ) : (
            <button
              onClick={onStartSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
            >
              <CircleDot className="w-3.5 h-3.5" />
              <span>Start Session</span>
            </button>
          )}

          <button
            onClick={onToggleStream}
            title={isStreaming ? 'Pause feed' : 'Resume feed'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-white/[0.1] bg-[#0E131F] text-slate-300 hover:text-white transition-colors"
          >
            {isStreaming ? (
              <>
                <Pause className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden md:inline">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Resume</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
