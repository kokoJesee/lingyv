"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import rough from "roughjs";
import {
  SIGNAL_BASELINES,
  type BodySignalDay,
  type SignalMetricKey,
} from "@/lib/universe-data";
import type { JourneyController } from "./use-support-journey";
import type { Scope, WearableProvider } from "@/lib/support-types";
import { availabilityNames, limitationText, metricName, metricText } from "./support-journey-state";

export interface BodySignalsProps {
  metric: SignalMetricKey;
  selectedDayIdx: number;
  weekData: BodySignalDay[];
  privacyLocalOnly: boolean;
  privacyPaused: boolean;
  journey?: JourneyController;
  onSelectMetric: (metric: SignalMetricKey) => void;
  onSelectDay: (idx: number) => void;
  onSaveDayNote: (idx: number, note: string) => void;
  onToggleLocalOnly: () => void;
  onTogglePaused: () => void;
}

function formatDelta(val: number | null | undefined, metricKey: SignalMetricKey): string {
  const cfg = SIGNAL_BASELINES[metricKey];
  if (val === null || val === undefined) return "未佩戴留空";
  const diff = +(val - cfg.base).toFixed(1);
  if (Math.abs(diff) < 0.05) return "与平时持平";
  const dir = diff > 0 ? "多" : "少";
  if (metricKey === "rhr") {
    return `${diff > 0 ? "比平时高 " : "比平时低 "}${Math.abs(diff)} ${cfg.unit}`;
  }
  return `比平时${dir} ${Math.abs(diff)} ${cfg.unit}`;
}

function LiveProviderRow({ provider, journey }: { provider: WearableProvider; journey: JourneyController }) {
  const [metrics, setMetrics] = useState<string[]>(
    provider.allowed_metrics.length ? provider.allowed_metrics : provider.available_metrics,
  );
  const [scopes, setScopes] = useState<Scope[]>(provider.scopes);
  const disabled = !!journey.action || journey.state?.session.status !== "ACTIVE";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px", borderTop: "1px dashed var(--line-crease)" }}>
      <strong style={{ color: "var(--ink-primary)" }}>
        {provider.is_simulated ? "模拟设备" : "设备来源"} · {provider.record_count} 条记录
      </strong>
      <label className="live-consent-check">
        <input
          type="checkbox"
          disabled={disabled}
          checked={scopes.includes("local_analysis")}
          onChange={(e) =>
            setScopes(e.target.checked ? [...scopes, "local_analysis"] : scopes.filter((s) => s !== "local_analysis"))
          }
        />
        <span>允许本机展示与基线分析</span>
      </label>
      <label className="live-consent-check">
        <input
          type="checkbox"
          disabled={disabled}
          checked={scopes.includes("model_context")}
          onChange={(e) =>
            setScopes(e.target.checked ? [...scopes, "model_context"] : scopes.filter((s) => s !== "model_context"))
          }
        />
        <span>允许必要设备观察用于支持对话</span>
      </label>
      <div className="signals-live-row">
        <button
          className="btn-paper-secondary"
          type="button"
          disabled={disabled}
          onClick={() => void journey.consent(provider, metrics, scopes)}
        >
          保存用途选择
        </button>
        <button
          className="btn-soft-ghost"
          type="button"
          disabled={disabled || !provider.scopes.length}
          onClick={() => void journey.consent(provider, [], [])}
        >
          撤回用途
        </button>
      </div>
    </div>
  );
}

export function BodySignals({
  metric,
  selectedDayIdx,
  weekData,
  privacyLocalOnly,
  privacyPaused,
  journey,
  onSelectMetric,
  onSelectDay,
  onSaveDayNote,
  onToggleLocalOnly,
  onTogglePaused,
}: BodySignalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [missingLeftPct, setMissingLeftPct] = useState(36);
  const [noteDraft, setNoteDraft] = useState(weekData[selectedDayIdx]?.note ?? "");
  const [scenario, setScenario] = useState("S02");

  const day = weekData[selectedDayIdx] ?? weekData[5];
  const cfg = SIGNAL_BASELINES[metric];

  useEffect(() => {
    setNoteDraft(day?.note ?? "");
  }, [selectedDayIdx, day?.note]);

  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(Math.floor(rect.width), 320);
    const h = Math.max(Math.floor(rect.height), 220);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padL = 44;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const rc = rough.canvas(canvas);

    const xFor = (i: number) => padL + (i / Math.max(weekData.length - 1, 1)) * plotW;
    const yFor = (v: number) => {
      const t = (v - cfg.min) / (cfg.max - cfg.min);
      return padT + (1 - Math.max(0, Math.min(1, t))) * plotH;
    };

    // 14-day personal baseline warm golden ribbon
    const yBandTop = yFor(cfg.bandMax);
    const yBandBot = yFor(cfg.bandMin);
    ctx.fillStyle = "rgba(232, 186, 86, 0.28)";
    ctx.fillRect(padL, yBandTop, plotW, Math.max(yBandBot - yBandTop, 8));

    // Faint horizontal reference lines & labels
    ctx.strokeStyle = "rgba(114, 88, 126, 0.18)";
    ctx.fillStyle = "#5F4C63";
    ctx.font = "600 11px Barlow, sans-serif";
    ctx.textAlign = "right";
    [cfg.max, cfg.base, cfg.min].forEach((val) => {
      const y = yFor(val);
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(String(val), padL - 8, y + 4);
    });

    const missingIdx = weekData.findIndex((d) => d[metric] === null);
    if (missingIdx >= 0) {
      setMissingLeftPct((xFor(missingIdx) / w) * 100);
    }

    // Build contiguous segments cleanly broken across null days
    const segments: Array<Array<[number, number]>> = [];
    let current: Array<[number, number]> = [];
    weekData.forEach((d, i) => {
      const val = d[metric];
      if (val === null) {
        if (current.length) segments.push(current);
        current = [];
      } else {
        current.push([xFor(i), yFor(val)]);
      }
    });
    if (current.length) segments.push(current);

    segments.forEach((pts) => {
      if (pts.length >= 2) {
        rc.curve(pts, {
          stroke: cfg.stroke,
          strokeWidth: 2.8,
          roughness: 1.15,
          bowing: 1.0,
        });
      }
    });

    // Date ticks & nodes
    ctx.textAlign = "center";
    weekData.forEach((d, i) => {
      const x = xFor(i);
      ctx.fillStyle = i === selectedDayIdx ? "#332436" : "#5F4C63";
      ctx.font = i === selectedDayIdx ? "700 11.5px Barlow, sans-serif" : "600 11px Barlow, sans-serif";
      ctx.fillText(d.date, x, h - 10);

      const val = d[metric];
      if (val !== null) {
        const y = yFor(val);
        const active = i === selectedDayIdx;
        ctx.beginPath();
        ctx.arc(x, y, active ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = active ? cfg.stroke : "#FFFDF9";
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = cfg.stroke;
        ctx.stroke();
      }
    });
  }, [cfg, metric, selectedDayIdx, weekData]);

  useEffect(() => {
    const id = window.requestAnimationFrame(drawChart);
    const onResize = () => drawChart();
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, [drawChart]);

  const missingDay = weekData.find((d) => d[metric] === null);

  return (
    <section id="screen-signals" className="screen active" aria-label="身心状态与潮汐晴雨手账">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">身心状态 · 彩虹潮汐晴雨手账</h2>
              <span className="screen-ornament">Body Signals &amp; Tide Horizon</span>
            </div>
            <p className="screen-head-desc">先看见起伏，再想想那天发生了什么。仅对照个人 14 日基线差值，0 评分、0 告警，缺测日诚实断开。</p>
          </div>

          <div className="signals-metric-tabs" role="tablist" aria-label="切换生理潮汐指标">
            {(
              [
                { id: "sleep", label: "睡眠时长" },
                { id: "hrv", label: "HRV 节律" },
                { id: "rhr", label: "静息心率" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                className={`metric-tab-btn${metric === tab.id ? " active" : ""}`}
                data-metric={tab.id}
                role="tab"
                aria-selected={metric === tab.id}
                type="button"
                onClick={() => onSelectMetric(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="spread-two-col">
          {/* Left Folio: Top Legend Band + Rough.js Tide Chart + 7-Day Stubs */}
          <div className="signals-chart-panel">
            <div className="signals-legend-band">
              <span id="signals-delta-headline" className="signals-delta-headline tabular-nums">
                {day.date} {cfg.label}：{day[metric] === null ? "未佩戴，曲线诚实断开" : formatDelta(day[metric], metric)}
              </span>
              <div className="signals-legend-keys">
                <span className="legend-swatch">
                  <span id="signals-legend-line" className="legend-line" style={{ background: cfg.stroke }} />
                  近 7 日手绘潮汐
                </span>
                <span className="legend-swatch">
                  <span className="legend-band" />
                  个人 14 日温和基线
                </span>
              </div>
            </div>

            <div className="signals-horizon-frame">
              <img className="signals-horizon-bg" src="/art/signals_tide_horizon.webp" alt="" aria-hidden="true" />
              <canvas ref={canvasRef} id="signals-rough-canvas" />
              {missingDay && (
                <div id="signals-missing-cloud" className="missing-cloud-marker" style={{ left: `${missingLeftPct}%` }}>
                  <img className="die-cut-sm" src="/art/mood_cloud_sleepy.webp" alt="缺测云朵留空" />
                  <span>{missingDay.date} 未佩戴留空</span>
                </div>
              )}
            </div>

            <div id="day-stubs-strip" className="day-stubs-strip" role="group" aria-label="近七日情绪晴雨日期票根">
              {weekData.map((d, idx) => {
                const v = d[metric];
                const shortDelta =
                  v === null ? "留空" : `${v - cfg.base >= 0 ? "+" : ""}${(v - cfg.base).toFixed(metric === "sleep" ? 1 : 0)}`;
                return (
                  <button
                    key={d.date}
                    type="button"
                    className={`day-stub-btn${idx === selectedDayIdx ? " active" : ""}`}
                    onClick={() => onSelectDay(idx)}
                  >
                    <span className="day-stub-date">{d.date}</span>
                    <img className="day-stub-cloud die-cut-sm" src={d.moodImg} alt={d.moodLabel} />
                    <span className="day-stub-delta">{shortDelta}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Folio: Tear-Off Grid Note + Dual-Stub Privacy Receipt */}
          <div className="signals-note-col">
            <div className="signals-grid-note deckle-note grid-paper">
              <img className="washi-tape signals-note-washi" src="/stationery/washi-sage-check.svg" alt="" aria-hidden="true" />
              <img className="signals-note-flower" src="/stationery/pressed-flowers.svg" alt="" aria-hidden="true" />

              <div className="signals-note-head">
                <h3 id="signals-note-date" className="signals-note-date tabular-nums">
                  {day.date} {day.weekday} · {day.moodLabel}
                </h3>
                <span className="rubber-stamp ink-mint">无评分 · 仅个人对照</span>
              </div>

              <div id="signals-metrics-summary" className="signals-metrics-summary">
                <div className="sig-mini-datum">
                  <span>睡眠对照</span>
                  <strong>{day.sleep === null ? "未佩戴" : formatDelta(day.sleep, "sleep")}</strong>
                </div>
                <div className="sig-mini-datum">
                  <span>HRV 对照</span>
                  <strong>{day.hrv === null ? "未佩戴" : formatDelta(day.hrv, "hrv")}</strong>
                </div>
                <div className="sig-mini-datum">
                  <span>静息心率</span>
                  <strong>{day.rhr === null ? "未佩戴" : formatDelta(day.rhr, "rhr")}</strong>
                </div>
              </div>

              <textarea
                id="signals-note-textarea"
                className="signals-note-textarea"
                aria-label="当日体感记录"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>修改后自动留在这页手账，绝不上传云端。</span>
                <button
                  id="signals-save-note-btn"
                  className="btn-planet-primary"
                  type="button"
                  onClick={() => onSaveDayNote(selectedDayIdx, noteDraft)}
                >
                  保存这天体感
                </button>
              </div>
            </div>

            <div className="privacy-dual-stub">
              <button
                id="privacy-local-toggle"
                className="privacy-stub-toggle"
                type="button"
                aria-pressed={privacyLocalOnly}
                onClick={onToggleLocalOnly}
              >
                <span>仅本机手账暂存</span>
                <span className="stub-pill-state">{privacyLocalOnly ? "已开启" : "已关闭"}</span>
              </button>
              <button
                id="privacy-pause-toggle"
                className="privacy-stub-toggle"
                type="button"
                aria-pressed={privacyPaused}
                onClick={onTogglePaused}
              >
                <span>暂停体征参考提示</span>
                <span className="stub-pill-state">{privacyPaused ? "已暂停" : "未暂停"}</span>
              </button>
            </div>

            {journey && (
              <details className="signals-live-details">
                <summary>后端模拟设备样本与用途授权（账号支持模式）</summary>
                <div className="signals-live-grid">
                  <div className="signals-live-row">
                    {journey.state?.session.status !== "ACTIVE" && (
                      <button
                        className="btn-planet-primary"
                        type="button"
                        disabled={!!journey.action || journey.pending || !journey.health?.runtime.psychology_enabled}
                        onClick={() => void journey.start()}
                      >
                        开启后端支持会话
                      </button>
                    )}
                    <select
                      className="signals-select"
                      aria-label="模拟样本"
                      value={scenario}
                      disabled={!!journey.action || journey.state?.session.status !== "ACTIVE"}
                      onChange={(e) => setScenario(e.target.value)}
                    >
                      {(journey.catalog?.scenarios ?? []).map((item) => (
                        <option key={item.scenario_id} value={item.scenario_id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn-paper-secondary"
                      type="button"
                      disabled={!!journey.action || journey.state?.session.status !== "ACTIVE" || !journey.catalog}
                      onClick={() => void journey.simulate(scenario)}
                    >
                      {journey.state?.wearables.record_count ? "切换 21 天模拟样本" : "导入 21 天模拟记录"}
                    </button>
                  </div>

                  {journey.state?.wearables.providers.map((provider) => (
                    <LiveProviderRow
                      key={`${provider.provider}:${journey.state?.wearables.revision}`}
                      provider={provider}
                      journey={journey}
                    />
                  ))}

                  {journey.analysis && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <strong>后端基线对照（14日 vs 近期3日）</strong>
                      {(journey.catalog?.metrics.filter((m) => m.usage === "core") ?? []).map((m) => {
                        const obs = journey.analysis?.observations.find((o) => o.metric_id === m.metric_id);
                        const st = journey.analysis?.metric_statuses.find((s) => s.metric_id === m.metric_id)?.status;
                        const b = obs && metricText(obs.metric_id, obs.baseline_median, obs.unit);
                        const r = obs && metricText(obs.metric_id, obs.recent_median, obs.unit);
                        return (
                          <span key={m.metric_id}>
                            {metricName(m.metric_id)}：
                            {b && r ? `基线 ${b.text} → 近期 ${r.text} ${r.unit}` : availabilityNames[st ?? "no_data"] ?? "暂无"}
                          </span>
                        );
                      })}
                      {journey.analysis.limitations.map((lim) => (
                        <small key={lim}>{limitationText(lim)}</small>
                      ))}
                    </div>
                  )}

                  {journey.notice && <p className="live-status-note" role="status">{journey.notice}</p>}
                  {journey.error && <p className="live-error-note" role="alert">{journey.error}</p>}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
