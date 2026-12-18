import React from 'react';
import { Eye, Gauge, Smile, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AggregateMetrics, ProductContext } from '../types/crowdsense';
import { AnimatedNumber, SurfaceCard } from './MotionPrimitives';

interface KpiStripProps {
  metrics: AggregateMetrics;
  context: ProductContext;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ metrics, context }) => {
  const valencePositive = metrics.netValence >= 0;

  const warningBadge =
    context === 's4'
      ? metrics.earlyWarningLevel === 'alert'
        ? {
            label: 'Alert',
            cls: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
            icon: <AlertTriangle className="w-3 h-3" />,
          }
        : metrics.earlyWarningLevel === 'elevated'
        ? {
            label: 'Elevated',
            cls: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
            icon: <AlertTriangle className="w-3 h-3" />,
          }
        : {
            label: 'Nominal',
            cls: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
            icon: <CheckCircle2 className="w-3 h-3" />,
          }
      : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: Tracked Faces */}
      <SurfaceCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Active Tracks
          </span>
          <Users className="w-4 h-4 text-slate-500" />
        </div>
        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <AnimatedNumber
            value={metrics.activeTracks}
            className="text-2xl font-semibold tracking-tight text-white"
          />
          <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
            <AnimatedNumber value={metrics.uniqueImpressions} /> unique
          </span>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
          <span>{metrics.validTracks} valid faces</span>
          <span className="font-mono text-slate-500">
            {metrics.qualityGatedCount} gated
          </span>
        </div>
      </SurfaceCard>

      {/* KPI 2: Attention Index */}
      <SurfaceCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Attention Index
          </span>
          <Eye className="w-4 h-4 text-slate-500" />
        </div>
        <div className="mt-2.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.attentionIndex}
            suffix="%"
            className="text-2xl font-semibold tracking-tight text-white"
          />
          <span className="text-[11px] text-slate-400">Head Pose</span>
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-white/[0.06]">
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, metrics.attentionIndex))}%` }}
            />
          </div>
        </div>
      </SurfaceCard>

      {/* KPI 3: Composite Engagement */}
      <SurfaceCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Engagement
          </span>
          <Gauge className="w-4 h-4 text-slate-500" />
        </div>
        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <AnimatedNumber
            value={metrics.engagementScore}
            suffix="%"
            className="text-2xl font-semibold tracking-tight text-white"
          />
          {warningBadge ? (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${warningBadge.cls}`}
            >
              {warningBadge.icon}
              {warningBadge.label}
            </span>
          ) : (
            <span className="text-[11px] font-mono text-emerald-300">
              {metrics.avgDwellSeconds}s dwell
            </span>
          )}
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
          <span>Model Confidence</span>
          <span className="font-mono text-slate-300">
            <AnimatedNumber value={metrics.confidenceScore} suffix="%" />
          </span>
        </div>
      </SurfaceCard>

      {/* KPI 4: Net Valence */}
      <SurfaceCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Crowd Valence
          </span>
          <Smile className="w-4 h-4 text-slate-500" />
        </div>
        <div className="mt-2.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.netValence}
            showSign
            className={`text-2xl font-semibold tracking-tight ${
              valencePositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          />
          <span className="text-[11px] font-mono text-slate-400">
            {metrics.fps} FPS
          </span>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
          <span>Pipeline Latency</span>
          <span
            className={`font-mono ${
              metrics.latencyMs < 500 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {metrics.latencyMs} ms
          </span>
        </div>
      </SurfaceCard>
    </div>
  );
};
