"use client";

import {
  BADGES,
  CORE_PLANET_ORDER,
  PLANETS,
  type ArchiveEntry,
  type CorePlanetId,
} from "@/lib/universe-data";

export interface GrowthArchiveProps {
  months: string[];
  activeMonth: string;
  entries: ArchiveEntry[];
  tiltMode: "25d" | "flat";
  planetFilter: "all" | CorePlanetId;
  unlockedBadges: string[];
  persistedCount: number;
  onSetTilt: (mode: "25d" | "flat") => void;
  onSetMonth: (month: string) => void;
  onFilterPlanet: (p: "all" | CorePlanetId) => void;
  onOpenDetail: (entryId: string) => void;
  onClickBadge: (badgeId: string) => void;
}

export function GrowthArchive({
  months,
  activeMonth,
  entries,
  tiltMode,
  planetFilter,
  unlockedBadges,
  persistedCount,
  onSetTilt,
  onSetMonth,
  onFilterPlanet,
  onOpenDetail,
  onClickBadge,
}: GrowthArchiveProps) {
  const visible = entries.filter((e) => planetFilter === "all" || e.planet === planetFilter);

  let voyagePath = "";
  if (visible.length >= 2) {
    visible.forEach((pt, idx) => {
      const px = (pt.x / 100) * 1000;
      const py = (pt.y / 100) * 420;
      if (idx === 0) {
        voyagePath += `M ${px} ${py}`;
      } else {
        const prev = visible[idx - 1];
        const mx = ((prev.x + pt.x) / 2 / 100) * 1000;
        const my = (((prev.y + pt.y) / 2 - 6) / 100) * 420;
        voyagePath += ` Q ${mx} ${my} ${px} ${py}`;
      }
    });
  }

  const [yr, mo] = activeMonth.split("-");
  const monthLabel = yr && mo ? `${yr}年${Number(mo)}月` : activeMonth;

  return (
    <section id="screen-archive" className="screen active" aria-label="2.5D 立体成长档案">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">成长档案 · 2.5D 多星球记忆星海</h2>
              <span className="screen-ornament">Rainbow Archipelago Archive</span>
            </div>
            <p className="screen-head-desc">
              按月独立成册、跨月严格断开；点击任意 3D 黏土地标展开缝线纪念小册，随时写下「后来呢？」。
              {persistedCount > 0 ? `（含 ${persistedCount} 张账号云端经历卡）` : ""}
            </p>
          </div>

          <div className="archive-view-controls">
            <div className="tilt-toggle-group" role="group" aria-label="切换星海俯瞰视角">
              <button
                id="archive-tilt-25d"
                className={`tilt-btn${tiltMode === "25d" ? " active" : ""}`}
                type="button"
                onClick={() => onSetTilt("25d")}
              >
                2.5D 立体俯瞰
              </button>
              <button
                id="archive-tilt-flat"
                className={`tilt-btn${tiltMode === "flat" ? " active" : ""}`}
                type="button"
                onClick={() => onSetTilt("flat")}
              >
                平面精读
              </button>
            </div>

            <div className="month-calendar-switch" role="group" aria-label="切换独立月份手账">
              <img className="ui-icon sm brass" src="/icons/calendar.svg" alt="" />
              {months.map((m) => (
                <button
                  key={m}
                  className={`month-pill-btn${activeMonth === m ? " active" : ""}`}
                  data-month={m}
                  type="button"
                  onClick={() => onSetMonth(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="archive-toolbar">
          <div className="archive-filter-pills" id="archive-filter-pills" role="group" aria-label="按星球筛选记忆地标">
            <button
              className={`archive-filter-btn${planetFilter === "all" ? " active" : ""}`}
              data-filter-planet="all"
              type="button"
              onClick={() => onFilterPlanet("all")}
            >
              全部星海
            </button>
            {CORE_PLANET_ORDER.map((pid) => {
              const p = PLANETS[pid];
              return (
                <button
                  key={pid}
                  className={`archive-filter-btn${planetFilter === pid ? " active" : ""}`}
                  data-filter-planet={pid}
                  type="button"
                  onClick={() => onFilterPlanet(pid)}
                >
                  {p.name} · {p.companionName}
                </button>
              );
            })}
          </div>
          <span className="rubber-stamp ink-brass" id="archive-month-count">
            本月已封缄 {entries.length} 处星岛记忆
          </span>
        </div>

        {/* 2.5D Interactive Tilted Archipelago Map */}
        <div className="archive-stage-3d">
          <div id="archive-board-tilt" className={`archive-board-tilt${tiltMode === "flat" ? " tilt-flat" : ""}`}>
            <div className="archive-map-canvas">
              <img className="archive-map-img" src="/art/archive_rainbow_archipelago.webp" alt="彩虹多星球星海群岛俯瞰图" />
              <img className="archive-map-compass" src="/stationery/compass-rose.svg" alt="" aria-hidden="true" />
              <img className="archive-map-flowers" src="/stationery/pressed-flowers.svg" alt="" aria-hidden="true" />
              <svg id="archive-routes-svg" className="archive-routes-svg" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
                {voyagePath && (
                  <>
                    <path d={voyagePath} fill="none" stroke="rgba(255, 248, 226, 0.92)" strokeWidth="4.5" strokeDasharray="10 10" strokeLinecap="round" />
                    <path d={voyagePath} fill="none" stroke="rgba(164, 114, 34, 0.72)" strokeWidth="2" strokeDasharray="10 10" strokeLinecap="round" />
                  </>
                )}
              </svg>
              <div id="archive-month-note" className="archive-month-note tabular-nums">
                {monthLabel} · 独立星海航线（跨月已断开）
              </div>
            </div>

            {/* 4 Island Zone Markers aligned to painted rainbow islands */}
            <span className="island-zone-badge" data-iz="peach" style={{ left: "18%", top: "84%" }}>云岚星 · 晨桃小屋</span>
            <span className="island-zone-badge" data-iz="amber" style={{ left: "42%", top: "12%" }}>橘尾屿 · 琥珀暖港</span>
            <span className="island-zone-badge" data-iz="mint" style={{ left: "58%", top: "89%" }}>虹汐湾 · 彩虹海湾</span>
            <span className="island-zone-badge" data-iz="lavender" style={{ left: "81%", top: "16%" }}>苔月秘森 · 月光温室</span>

            {/* Explicitly-Sized 3D Clay Landmarks Layer */}
            <div id="archive-landmarks-layer" className="archive-landmarks-layer">
              {entries.map((entry) => {
                const dimmed = planetFilter !== "all" && entry.planet !== planetFilter;
                return (
                  <div
                    key={entry.id}
                    className={`landmark-anchor${dimmed ? " dimmed" : ""}`}
                    style={{ left: `${entry.x}%`, top: `${entry.y}%` }}
                  >
                    <button
                      type="button"
                      className="landmark-node-btn"
                      aria-label={`${entry.date} ${entry.title}`}
                      onClick={() => onOpenDetail(entry.id)}
                    >
                      <img className="landmark-clay-img" src={entry.landmarkImg} alt={entry.title} />
                    </button>
                    <button
                      type="button"
                      className="landmark-caption-pill"
                      onClick={() => onOpenDetail(entry.id)}
                    >
                      <strong>{entry.date}</strong>
                      {entry.title}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Story Keepsake Souvenir Ribbon */}
        <div className="archive-keepsake-ribbon">
          <div className="keepsake-ribbon-label">
            <strong>星球故事纪念徽章带</strong>
            <span>点开任意已收集徽章，重温当时做出的温柔选择</span>
          </div>
          <div id="archive-keepsake-badges" className="keepsake-badges-strip">
            {BADGES.map((b) => {
              const unlocked = unlockedBadges.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`keepsake-pill-btn${unlocked ? "" : " locked"}`}
                  onClick={() => onClickBadge(b.id)}
                >
                  <img className="die-cut-sm" src={b.img} alt="" />
                  <span>{b.name}{unlocked ? "" : "（待收集）"}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
