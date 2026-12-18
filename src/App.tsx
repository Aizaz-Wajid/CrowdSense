import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { KpiStrip } from './components/KpiStrip';
import { VideoCanvasOverlay } from './components/VideoCanvasOverlay';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { LiveEventFeed } from './components/LiveEventFeed';
import { SessionReportsView } from './components/SessionReportsView';
import { ApiInspectorView } from './components/ApiInspectorView';
import { UpscalerView } from './components/UpscalerView';
import {
  AlertEvent,
  CameraSourceMode,
  MoodTrendPoint,
  NavTab,
  ProductContext,
  SessionRecord,
  TelemetryFrame,
  ZoneSummary,
} from './types/crowdsense';
import {
  CONTEXT_CONFIGS,
  CrowdSimulator,
  SAMPLE_SESSIONS,
} from './utils/simulator';

const API_BASE = 'http://localhost:8000';
const WS_BASE = 'ws://localhost:8000';

export default function App() {
  const [context, setContext] = useState<ProductContext>('s4');
  const [activeTab, setActiveTab] = useState<NavTab>('live');
  const [sourceMode, setSourceMode] = useState<CameraSourceMode>('demo');
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const [privacyBlur, setPrivacyBlur] = useState<boolean>(false);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [showHeadPose, setShowHeadPose] = useState<boolean>(true);

  const simulatorRef = useRef<CrowdSimulator>(new CrowdSimulator('s4'));
  const wsRef = useRef<WebSocket | null>(null);

  const initialTick = useMemo(() => {
    const sim = new CrowdSimulator('s4');
    const history: MoodTrendPoint[] = [];
    let latest = sim.step(0.5);
    for (let i = 0; i < 16; i++) {
      latest = sim.step(0.5);
      history.push(latest.trendPoint);
    }
    simulatorRef.current = sim;
    return { latest, history };
  }, []);

  const [frame, setFrame] = useState<TelemetryFrame>(initialTick.latest.frame);
  const [zones, setZones] = useState<ZoneSummary[]>(initialTick.latest.zones);
  const [trend, setTrend] = useState<MoodTrendPoint[]>(initialTick.history);
  const [alerts, setAlerts] = useState<AlertEvent[]>([
    {
      id: 'init-1',
      timestamp: new Date().toTimeString().slice(0, 8),
      severity: 'info',
      category: 'System',
      message:
        'CrowdSense telemetry initialized. Connecting to FastAPI WebSocket (local simulator fallback active).',
    },
  ]);
  const [sessions, setSessions] = useState<SessionRecord[]>(SAMPLE_SESSIONS);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/sessions`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SessionRecord[] | null) => {
        if (Array.isArray(data) && data.length > 0) {
          setSessions((prev) => {
            const ids = new Set(data.map((d) => d.id));
            return [...data, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      })
      .catch(() => {
        // Backend offline; keep sample sessions
      });
  }, []);

  useEffect(() => {
    if (!isStreaming || sourceMode === 'video' || sourceMode === 'webcam') {
      wsRef.current?.close();
      wsRef.current = null;
      setBackendConnected(false);
      if (sourceMode === 'video' || sourceMode === 'webcam') {
        setFrame((prev) => ({ ...prev, tracks: [] }));
      }
      return;
    }

    let cancelled = false;
    const ws = new WebSocket(`${WS_BASE}/ws/stream?context=${context}`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (cancelled) return;
      setBackendConnected(true);
      setAlerts((prev) => [
        {
          id: `ws-open-${Date.now()}`,
          timestamp: new Date().toTimeString().slice(0, 8),
          severity: 'info',
          category: 'System',
          message: 'Connected to live FastAPI WebSocket (Layer A/B pipeline active).',
        },
        ...prev.slice(0, 14),
      ]);
    };

    ws.onmessage = (event) => {
      if (cancelled) return;
      try {
        const msg = JSON.parse(event.data);
        if (msg?.type === 'telemetry' && msg.frame) {
          const nextFrame: TelemetryFrame = msg.frame;
          setFrame(nextFrame);
          if (Array.isArray(msg.zones)) {
            setZones(msg.zones);
          }
          const m = nextFrame.metrics;
          const negCount =
            m.expressionMix.Angry +
            m.expressionMix.Fear +
            m.expressionMix.Disgust +
            m.expressionMix.Sad * 0.8;
          const negShare = Math.round((negCount / Math.max(1, m.validTracks)) * 100);
          setTrend((prev) => [
            ...prev.slice(-29),
            {
              time: msg.serverTime || new Date().toTimeString().slice(0, 8),
              engagement: m.engagementScore,
              attention: m.attentionIndex,
              valence: m.netValence,
              negativeShare: negShare,
              activeFaces: m.activeTracks,
            },
          ]);
        }
      } catch {
        // Ignore malformed frame
      }
    };

    ws.onerror = () => {
      if (!cancelled) setBackendConnected(false);
    };

    ws.onclose = () => {
      if (!cancelled) setBackendConnected(false);
    };

    return () => {
      cancelled = true;
      ws.close();
      wsRef.current = null;
    };
  }, [isStreaming, context, sourceMode]);

  useEffect(() => {
    if (
      !isStreaming ||
      backendConnected ||
      sourceMode === 'video' ||
      sourceMode === 'webcam'
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      const { frame: nextFrame, trendPoint, zones: nextZones, newAlert } =
        simulatorRef.current.step(0.5);
      setFrame(nextFrame);
      setZones(nextZones);
      setTrend((prev) => [...prev.slice(-29), trendPoint]);
      if (newAlert) {
        setAlerts((prev) => [newAlert, ...prev.slice(0, 14)]);
      }
    }, 650);

    return () => window.clearInterval(timer);
  }, [isStreaming, backendConnected, sourceMode]);

  const handleRealTelemetry = React.useCallback(
    (
      nextFrame: TelemetryFrame,
      nextZones: ZoneSummary[],
      trendPoint: MoodTrendPoint
    ) => {
      setFrame(nextFrame);
      setZones(nextZones);
      setTrend((prev) => [...prev.slice(-29), trendPoint]);
    },
    []
  );

  const handleContextChange = (nextCtx: ProductContext) => {
    setContext(nextCtx);
    simulatorRef.current.setContext(nextCtx);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ context: nextCtx }));
    }
    const step = simulatorRef.current.step(0.5);
    setFrame(step.frame);
    setZones(step.zones);
    setAlerts((prev) => [
      {
        id: `ctx-${Date.now()}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        severity: 'info',
        category: 'System',
        message: `Switched deployment preset to ${CONTEXT_CONFIGS[nextCtx].name}.`,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const handleSaveLiveSnapshot = () => {
    const cfg = CONTEXT_CONFIGS[context];
    const avgEng = Math.round(
      trend.reduce((s, p) => s + p.engagement, 0) / Math.max(1, trend.length)
    );
    const avgAttn = Math.round(
      trend.reduce((s, p) => s + p.attention, 0) / Math.max(1, trend.length)
    );
    const newSession: SessionRecord = {
      id: `SES-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${
        sessions.length + 1
      }`,
      title: `${cfg.shortName} — Live Snapshot`,
      context,
      cameraLabel: cfg.cameraLabel,
      startedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      durationMinutes: Math.max(1, Math.round((trend.length * 0.65) / 60)),
      uniqueImpressions: frame.metrics.uniqueImpressions,
      avgEngagement: avgEng,
      avgAttention: avgAttn,
      netValence: frame.metrics.netValence,
      avgDwellSec: frame.metrics.avgDwellSeconds,
      avgFps: frame.metrics.fps,
      avgLatencyMs: frame.metrics.latencyMs,
      idSwitches: 0,
      qualityGatedPct: Math.round(
        (frame.metrics.qualityGatedCount / Math.max(1, frame.metrics.activeTracks)) *
          100
      ),
      dominantExpression: 'Neutral',
      notes:
        'Captured from live dashboard session buffer. Aggregate metrics only; zero face images stored.',
      trend: trend.slice(-10),
    };

    setSessions((prev) => [newSession, ...prev]);

    fetch(`${API_BASE}/api/v1/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSession),
    }).catch(() => {
      // Offline fallback already saved in local state
    });
  };

  const cfg = CONTEXT_CONFIGS[context];

  return (
    <div className="min-h-screen bg-[#080B12] text-slate-100 flex flex-col">
      <TopBar
        context={context}
        onContextChange={handleContextChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isStreaming={isStreaming}
        onToggleStream={() => setIsStreaming((s) => !s)}
        earlyWarningLevel={frame.metrics.earlyWarningLevel}
        backendConnected={backendConnected}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-white/[0.06]">
          <div className="pb-3">
            <h1 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
              {cfg.name}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{cfg.subtitle}</p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-300 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero Face Storage · Privacy-First</span>
          </div>
        </div>

        <div key={activeTab} className="animate-fade-in space-y-5">
          {activeTab === 'live' && (
            <>
              <KpiStrip metrics={frame.metrics} context={context} />
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                <div className="xl:col-span-8">
                  <VideoCanvasOverlay
                    frame={frame}
                    zones={zones}
                    context={context}
                    sourceMode={sourceMode}
                    onSourceModeChange={setSourceMode}
                    onRealTelemetry={handleRealTelemetry}
                    privacyBlur={privacyBlur}
                    onTogglePrivacyBlur={() => setPrivacyBlur((v) => !v)}
                    showHeatmap={showHeatmap}
                    onToggleHeatmap={() => setShowHeatmap((v) => !v)}
                    showHeadPose={showHeadPose}
                    onToggleHeadPose={() => setShowHeadPose((v) => !v)}
                  />
                </div>
                <div className="xl:col-span-4">
                  <LiveEventFeed alerts={alerts} tracks={frame.tracks} />
                </div>
              </div>
              <AnalyticsPanel
                trend={trend}
                metrics={frame.metrics}
                zones={zones}
                context={context}
              />
            </>
          )}

          {activeTab === 'reports' && (
            <SessionReportsView
              sessions={sessions}
              onSaveLiveSnapshot={handleSaveLiveSnapshot}
            />
          )}

          {activeTab === 'api' && <ApiInspectorView latestFrame={frame} />}

          {activeTab === 'upscaler' && <UpscalerView />}
        </div>
      </main>
    </div>
  );
}
