import React, { useState } from 'react';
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
    <SurfaceCard className="p-4 flex flex-col h-full min-h-[400px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTab('signals')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              tab === 'signals'
                ? 'bg-white/[0.1] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Events ({alerts.length})
          </button>
          <button
            onClick={() => setTab('tracks')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              tab === 'tracks'
                ? 'bg-white/[0.1] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Tracks ({tracks.length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'signals' ? (
        <div className="flex-1 space-y-2 overflow-y-auto pr-1 max-h-[430px]">
          {alerts.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500 py-14">
              No events yet.
            </div>
          ) : (
            alerts.map((evt) => {
              const borderAccent =
                evt.severity === 'critical'
                  ? 'border-l-rose-500'
                  : evt.severity === 'warning'
                  ? 'border-l-amber-500'
                  : 'border-l-cyan-500';
              return (
                <div
                  key={evt.id}
                  className={`rounded-lg bg-[#141B2B]/60 border border-white/[0.05] border-l-2 p-3 text-xs ${borderAccent}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-200">{evt.category}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {evt.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {evt.message}
                  </p>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[430px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400 font-medium">
                <th className="py-2 pr-2">ID</th>
                <th className="py-2 px-2">Mood</th>
                <th className="py-2 px-2">Gaze</th>
                <th className="py-2 pl-2 text-right">Dwell</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {tracks.slice(0, 12).map((t) => (
                <tr key={t.trackId} className="hover:bg-white/[0.03]">
                  <td className="py-2 pr-2 font-mono text-slate-300">{t.trackId}</td>
                  <td className="py-2 px-2">
                    <span className="inline-flex items-center gap-1.5 text-slate-200">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: EXPRESSION_COLORS[t.expression] }}
                      />
                      {t.expression}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-slate-300">
                    {t.headPose.facingScreen ? 'Facing' : 'Away'}
                  </td>
                  <td className="py-2 pl-2 text-right font-mono text-slate-400 tabular-nums">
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
