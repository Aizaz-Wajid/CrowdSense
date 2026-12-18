import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Clock, Download, FileText, PlusCircle, Trash2 } from 'lucide-react';
import { SessionRecord } from '../types/crowdsense';
import { CONTEXT_CONFIGS, EXPRESSION_COLORS } from '../utils/simulator';
import { SurfaceCard } from './MotionPrimitives';

interface SessionReportsViewProps {
  sessions: SessionRecord[];
  onSaveLiveSnapshot: () => void;
  onDeleteSession: (id: string) => void;
}

export const SessionReportsView: React.FC<SessionReportsViewProps> = ({
  sessions,
  onSaveLiveSnapshot,
  onDeleteSession,
}) => {
  const [selectedId, setSelectedId] = useState<string>(sessions[0]?.id ?? '');

  useEffect(() => {
    if (sessions[0] && !sessions.some((s) => s.id === selectedId)) {
      setSelectedId(sessions[0].id);
    } else if (sessions[0] && sessions[0].id !== selectedId) {
      setSelectedId(sessions[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions.length]);

  const selected =
    sessions.find((s) => s.id === selectedId) ?? sessions[0] ?? null;

  const handleExportJson = (session: SessionRecord) => {
    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.id.toLowerCase()}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <SurfaceCard className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Session Reports</h2>
          <p className="text-xs text-slate-400">
            View attention, engagement, and mood summaries from your recorded sessions.
          </p>
        </div>
        <button
          onClick={onSaveLiveSnapshot}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/[0.08] hover:bg-white/[0.12] border border-white/[0.1] text-slate-200 text-xs font-medium transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>Save Quick Snapshot</span>
        </button>
      </SurfaceCard>

      {sessions.length === 0 ? (
        <SurfaceCard className="p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-200">
            No session reports yet
          </p>
          <p className="text-xs text-slate-400">
            Click <strong>Start Session</strong> in the top bar, then{' '}
            <strong>End Session</strong> to generate a report, or click{' '}
            <strong>Save Quick Snapshot</strong> above.
          </p>
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Session List */}
          <div className="lg:col-span-4 space-y-2.5">
            {sessions.map((s) => {
              const active = s.id === selected?.id;
              const cfg = CONTEXT_CONFIGS[s.context];
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141B2B] border-cyan-500/40'
                      : 'panel hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-cyan-400">
                      {cfg.shortName}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-500">
                        {s.id}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(s.id);
                        }}
                        title="Delete report"
                        className="text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="mt-1 text-sm font-medium text-white">{s.title}</h4>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {s.startedAt.slice(0, 16)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {s.durationMinutes}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        {/* Selected Report */}
        {selected && (
          <SurfaceCard className="lg:col-span-8 p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base font-semibold text-white">
                    {selected.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {selected.cameraLabel} · Started {selected.startedAt}
                </p>
              </div>
              <button
                onClick={() => handleExportJson(selected)}
                title="Downloads all metrics and timeline data as a portable .json file"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#141B2B] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-slate-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON</span>
              </button>
            </div>

            {/* Plain-English Summary */}
            <div className="rounded-lg bg-[#141B2B]/70 border border-white/[0.06] p-3.5 text-xs text-slate-200 leading-relaxed">
              {selected.notes}
            </div>

            {/* 4 Key Numbers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg bg-[#080B12] border border-white/[0.06] p-3">
                <div className="text-[11px] text-slate-400">People Seen</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-white">
                  {selected.uniqueImpressions}
                </div>
              </div>
              <div className="rounded-lg bg-[#080B12] border border-white/[0.06] p-3">
                <div className="text-[11px] text-slate-400">Avg Attention</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-indigo-300">
                  {selected.avgAttention}%
                </div>
              </div>
              <div className="rounded-lg bg-[#080B12] border border-white/[0.06] p-3">
                <div className="text-[11px] text-slate-400">Avg Engagement</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-cyan-300">
                  {selected.avgEngagement}%
                </div>
              </div>
              <div className="rounded-lg bg-[#080B12] border border-white/[0.06] p-3">
                <div className="text-[11px] text-slate-400">Main Mood</div>
                <div className="mt-1 text-xl font-semibold text-white">
                  {selected.dominantExpression}
                </div>
              </div>
            </div>

            {/* Mood Breakdown Pills (when available) */}
            {selected.expressionShare &&
              Object.keys(selected.expressionShare).length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-slate-300 mb-2">
                    Mood Breakdown
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selected.expressionShare)
                      .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                      .map(([mood, pct]) => (
                        <span
                          key={mood}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#080B12] border border-white/[0.08] text-xs text-slate-200"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor:
                                EXPRESSION_COLORS[
                                  mood as keyof typeof EXPRESSION_COLORS
                                ] ?? '#94A3B8',
                            }}
                          />
                          <span>{mood}</span>
                          <span className="font-mono text-slate-400">{pct}%</span>
                        </span>
                      ))}
                  </div>
                </div>
              )}

            {/* Timeline Chart */}
            <div>
              <h4 className="text-xs font-medium text-slate-300 mb-2">
                Attention &amp; Engagement Over Time
              </h4>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={selected.trend}
                    margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.08)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="time"
                      stroke="#475569"
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#475569"
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E131F',
                        borderColor: 'rgba(255, 255, 255, 0.12)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F8FAFC',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="engagement"
                      name="Engagement %"
                      stroke="#22D3EE"
                      fill="#22D3EE22"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="attention"
                      name="Attention %"
                      stroke="#818CF8"
                      fill="#818CF818"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </SurfaceCard>
        )}
        </div>
      )}
    </div>
  );
};
