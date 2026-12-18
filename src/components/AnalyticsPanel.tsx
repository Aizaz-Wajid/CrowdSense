import React from 'react';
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
  context,
}) => {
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
          <h3 className="text-sm font-semibold text-white">
            Mood &amp; Attention Trend
          </h3>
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

        <div className="h-52 w-full">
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

      {/* Right: Expressions Breakdown */}
      <SurfaceCard className="lg:col-span-5 p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-semibold text-white">Expressions</h3>
          <span className="text-[11px] font-mono text-slate-400">
            {metrics.expressionMix.Uncertain} gated
          </span>
        </div>

        <div className="h-52 w-full">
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
      </SurfaceCard>
    </div>
  );
};
