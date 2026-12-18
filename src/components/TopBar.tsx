import React from 'react';
import {
  Activity,
  BarChart3,
  Braces,
  GraduationCap,
  Pause,
  Play,
  ScanFace,
  ShieldAlert,
  TrendingUp,
  Wand2,
} from 'lucide-react';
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

const CONTEXT_ICONS: Record<ProductContext, React.ReactNode> = {
  s4: <ShieldAlert className="w-3.5 h-3.5" />,
  marketing: <TrendingUp className="w-3.5 h-3.5" />,
  edusphere: <GraduationCap className="w-3.5 h-3.5" />,
};

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'live', label: 'Live Monitor', icon: <Activity className="w-3.5 h-3.5" /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'api', label: 'API & Schema', icon: <Braces className="w-3.5 h-3.5" /> },
  { id: 'upscaler', label: 'Upscaler', icon: <Wand2 className="w-3.5 h-3.5" /> },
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
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080B12]/90 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ScanFace className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold tracking-tight text-white text-sm">
                CrowdSense
              </span>
              <span className="hidden sm:inline-block text-[11px] font-medium text-slate-500">
                CyMax Vision
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white/[0.08] text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className={active ? 'text-cyan-400' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Controls: Context Selector + Stream Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center bg-[#0E131F] p-0.5 rounded-lg border border-white/[0.08]">
            {(['s4', 'marketing', 'edusphere'] as ProductContext[]).map((ctx) => {
              const cfg = CONTEXT_CONFIGS[ctx];
              const active = context === ctx;
              return (
                <button
                  key={ctx}
                  onClick={() => onContextChange(ctx)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#1A2235] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={cfg.subtitle}
                >
                  <span className={active ? 'text-cyan-400' : 'text-slate-500'}>
                    {CONTEXT_ICONS[ctx]}
                  </span>
                  <span>{cfg.shortName}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={onToggleStream}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              !isStreaming
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/15'
                : isAlert
                ? 'bg-rose-500/10 border-rose-500/35 text-rose-300 hover:bg-rose-500/15'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                !isStreaming
                  ? 'bg-amber-400'
                  : isAlert
                  ? 'bg-rose-400'
                  : 'bg-emerald-400'
              }`}
            />
            <span className="font-mono text-[11px] tracking-wide">
              {!isStreaming ? 'PAUSED' : backendConnected ? 'LIVE · WS' : 'LIVE'}
            </span>
            {isStreaming ? (
              <Pause className="w-3 h-3 opacity-75" />
            ) : (
              <Play className="w-3 h-3 opacity-75" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation & Context Bar */}
      <div className="md:hidden border-t border-white/[0.06] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                  active
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
