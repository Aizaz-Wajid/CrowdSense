import React from 'react';
import { Pause, Play, ScanFace } from 'lucide-react';
import { NavTab, ProductContext } from '../types/crowdsense';
import { CONTEXT_CONFIGS } from '../utils/simulator';

interface TopBarProps {
  context: ProductContext;
  onContextChange: (ctx: ProductContext) => void;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isStreaming: boolean;
  onToggleStream: () => void;
  earlyWarningLevel: 'normal' | 'elevated' | 'alert';
  backendConnected: boolean;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'reports', label: 'Reports' },
  { id: 'upscaler', label: 'Upscaler' },
  { id: 'api', label: 'API' },
];

export const TopBar: React.FC<TopBarProps> = ({
  context,
  onContextChange,
  activeTab,
  onTabChange,
  isStreaming,
  onToggleStream,
  earlyWarningLevel,
  backendConnected,
}) => {
  const isAlert = isStreaming && earlyWarningLevel === 'alert' && context === 's4';

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080B12]/95 backdrop-blur-sm">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand + Simple Text Tabs */}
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

        {/* Right: Simple Preset Select + Live/Pause */}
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

          <button
            onClick={onToggleStream}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              !isStreaming
                ? 'bg-slate-800 border-slate-700 text-slate-300'
                : isAlert
                ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                !isStreaming
                  ? 'bg-slate-400'
                  : isAlert
                  ? 'bg-rose-400'
                  : 'bg-emerald-400'
              }`}
            />
            <span>
              {!isStreaming ? 'Paused' : backendConnected ? 'Live · WS' : 'Live'}
            </span>
            {isStreaming ? (
              <Pause className="w-3 h-3 opacity-70" />
            ) : (
              <Play className="w-3 h-3 opacity-70" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
