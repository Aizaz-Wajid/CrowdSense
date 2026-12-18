import React from 'react';
import { AggregateMetrics, ProductContext } from '../types/crowdsense';
import { AnimatedNumber, SurfaceCard } from './MotionPrimitives';

interface KpiStripProps {
  metrics: AggregateMetrics;
  context: ProductContext;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ metrics, context }) => {
  const valencePositive = metrics.netValence >= 0;

  const statusText =
    context === 's4'
      ? metrics.earlyWarningLevel === 'alert'
        ? { label: 'Alert', cls: 'text-rose-400' }
        : metrics.earlyWarningLevel === 'elevated'
        ? { label: 'Watch', cls: 'text-amber-400' }
        : { label: 'Normal', cls: 'text-emerald-400' }
      : { label: `${metrics.avgDwellSeconds}s dwell`, cls: 'text-slate-400' };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <SurfaceCard className="p-4">
        <div className="text-xs text-slate-400">Active Faces</div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.activeTracks}
            className="text-2xl font-semibold text-white"
          />
          <span className="text-xs text-slate-400 tabular-nums">
            {metrics.uniqueImpressions} total
          </span>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-4">
        <div className="text-xs text-slate-400">Attention</div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.attentionIndex}
            suffix="%"
            className="text-2xl font-semibold text-white"
          />
          <span className="text-xs text-slate-400">Facing screen</span>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-4">
        <div className="text-xs text-slate-400">Engagement</div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.engagementScore}
            suffix="%"
            className="text-2xl font-semibold text-white"
          />
          <span className={`text-xs font-medium ${statusText.cls}`}>
            {statusText.label}
          </span>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-4">
        <div className="text-xs text-slate-400">Mood Valence</div>
        <div className="mt-1.5 flex items-baseline justify-between">
          <AnimatedNumber
            value={metrics.netValence}
            showSign
            className={`text-2xl font-semibold ${
              valencePositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          />
          <span className="text-xs text-slate-400 tabular-nums">
            {metrics.fps} FPS
          </span>
        </div>
      </SurfaceCard>
    </div>
  );
};
