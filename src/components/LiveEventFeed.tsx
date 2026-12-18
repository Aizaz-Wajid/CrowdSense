import React, { useState } from 'react';
import { AlertTriangle, Bell, Info, ShieldCheck, Users } from 'lucide-react';
import { AlertEvent, FaceTrack } from '../types/crowdsense';
import { EXPRESSION_COLORS } from '../utils/simulator';
import { SurfaceCard } from './MotionPrimitives';

interface LiveEventFeedProps {
  alerts: AlertEvent[];
  tracks: FaceTrack[];
}

export const LiveEventFeed: React.FC<LiveEventFeedProps> = ({ alerts, tracks }) => {
  const [tab, setTab] = useState<'signals' | 'tracks'>('signals');

  return (
    <SurfaceCard className="p-4 flex flex-col h-full min-h-[420px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-1 bg-[#080B12] p-0.5 rounded-lg border border-white/[0.08]">
          <button
            onClick={() => setTab('signals')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              tab === 'signals'
                ? 'bg-[#1A2235] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-3.5 h-3.5 text-cyan-400" />
            <span>Signals</span>
            {alerts.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-white/[0.08] text-slate-300">
                {alerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('tracks')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              tab === 'tracks'
                ? 'bg-[#1A2235] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tracks</span>
            <span className="ml-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-white/[0.08] text-slate-300">
              {tracks.length}
            </span>
          </button>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Ephemeral
        </span>
      </div>

      {/* Tab Content */}
      {tab === 'signals' ? (
        <div
          key="signals"
          className="flex-1 space-y-2 overflow-y-auto pr-1 max-h-[430px] animate-fade-in"
        >
          {alerts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-xs text-slate-500 py-14 text-center">
              <Bell className="w-5 h-5 text-slate-600 mb-2" />
              Monitoring baseline. No anomalies detected.
            </div>
          ) : (
            alerts.map((evt) => {
              const borderAccent =
                evt.severity === 'critical'
                  ? 'border-l-rose-500 bg-rose-500/[0.06] border-white/[0.06]'
                  : evt.severity === 'warning'
                  ? 'border-l-amber-500 bg-amber-500/[0.06] border-white/[0.06]'
                  : 'border-l-cyan-500 bg-[#141B2B]/60 border-white/[0.06]';
              return (
                <div
                  key={evt.id}
                  className={`rounded-lg border border-l-2 p-3 text-xs ${borderAccent}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-200 flex items-center gap-1.5">
                      {evt.severity === 'critical' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      ) : evt.severity === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                      {evt.category}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {evt.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300/90 leading-relaxed">
                    {evt.message}
                  </p>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div
          key="tracks"
          className="flex-1 overflow-x-auto overflow-y-auto max-h-[430px] animate-fade-in"
        >
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400 font-medium">
                <th className="py-2 pr-2">Track ID</th>
                <th className="py-2 px-2">Expression</th>
                <th className="py-2 px-2">Pose</th>
                <th className="py-2 pl-2 text-right">Dwell</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {tracks.slice(0, 12).map((t) => (
                <tr
                  key={t.trackId}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-2 pr-2 font-mono text-slate-300">{t.trackId}</td>
                  <td className="py-2 px-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: EXPRESSION_COLORS[t.expression] }}
                      />
                      <span className="text-slate-200">{t.expression}</span>
                    </span>
                  </td>
                  <td className="py-2 px-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        t.headPose.facingScreen
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {t.headPose.facingScreen ? 'Facing' : 'Away'}
                    </span>
                  </td>
                  <td className="py-2 pl-2 text-right font-mono text-slate-300 tabular-nums">
                    {t.dwellSeconds.toFixed(1)}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SurfaceCard>
  );
};
