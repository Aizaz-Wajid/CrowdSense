import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, MapPin, Smile } from 'lucide-react';
import {
  AggregateMetrics,
  ExpressionClass,
  MoodTrendPoint,
  ProductContext,
  ZoneSummary,
} from '../types/crowdsense';
import { EXPRESSION_COLORS } from '../utils/simulator';
import { SurfaceCard } from './MotionPrimitives';

interface AnalyticsPanelProps {
  trend: MoodTrendPoint[];
  metrics: AggregateMetrics;
  zones: ZoneSummary[];
  context: ProductContext;
}

const ORDERED_CLASSES: ExpressionClass[] = [
  'Happy',
  'Neutral',
  'Surprised',
  'Sad',
  'Angry',
  'Fear',
  'Disgust',
];

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  trend,
  metrics,
  zones,
  context,
}) => {
  const [rightTab, setRightTab] = useState<'expressions' | 'zones'>('expressions');

  const totalValid = Math.max(1, metrics.validTracks);
  const expressionData = ORDERED_CLASSES.map((cls) => ({
    name: cls,
    count: metrics.expressionMix[cls],
    pct: Math.round((metrics.expressionMix[cls] / totalValid) * 100),
    color: EXPRESSION_COLORS[cls],
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Mood & Attention Trend */}
      <SurfaceCard className="lg:col-span-7 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Mood &amp; Attention Trend
            </h3>
            <p className="text-[11px] text-slate-400">
              Rolling aggregate telemetry window
            </p>
          </div>
          <div className="flex items-center gap-3.5 text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Engagement
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              Attention
            </span>
            {context === 's4' && (
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Negative
              </span>
            )}
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="attnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818CF8" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#engGrad)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="attention"
                name="Attention %"
                stroke="#818CF8"
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#attnGrad)"
                isAnimationActive={false}
              />
              {context === 's4' && (
                <Area
                  type="monotone"
                  dataKey="negativeShare"
                  name="Negative %"
                  stroke="#F43F5E"
                  strokeWidth={1.5}
                  fillOpacity={0}
                  isAnimationActive={false}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </SurfaceCard>

      {/* Right: Expressions / Zones Card */}
      <SurfaceCard className="lg:col-span-5 p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1 bg-[#080B12] p-0.5 rounded-lg border border-white/[0.08]">
            <button
              onClick={() => setRightTab('expressions')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                rightTab === 'expressions'
                  ? 'bg-[#1A2235] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-cyan-400" />
              <span>Expressions</span>
            </button>
            <button
              onClick={() => setRightTab('zones')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                rightTab === 'zones'
                  ? 'bg-[#1A2235] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Zones</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            {rightTab === 'expressions'
              ? `${metrics.expressionMix.Uncertain} gated`
              : `${zones.length} ROIs`}
          </span>
        </div>

        {rightTab === 'expressions' ? (
          <div key="exp" className="h-56 w-full animate-fade-in">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={expressionData}
                layout="vertical"
                margin={{ top: 2, right: 16, left: 6, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.08)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  stroke="#475569"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={66}
                  stroke="#475569"
                  tick={{ fontSize: 11, fill: '#CBD5E1' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Share']}
                  contentStyle={{
                    backgroundColor: '#0E131F',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="pct" radius={[0, 4, 4, 0]} barSize={13} isAnimationActive={false}>
                  {expressionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div key="zones" className="space-y-2 h-56 overflow-y-auto pr-1 animate-fade-in">
            {zones.map((z) => (
              <div
                key={z.id}
                className="rounded-lg bg-[#141B2B]/70 border border-white/[0.06] p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-cyan-400">
                      {z.id}
                    </span>
                    <span className="text-xs font-medium text-slate-200">
                      {z.label}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="tabular-nums">
                      <strong className="text-slate-200">{z.occupancy}</strong> active
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <strong className="text-slate-200">{z.avgDwellSec}s</strong>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-semibold tabular-nums text-white">
                    {z.attentionRate}%
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {z.dominantMood}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
