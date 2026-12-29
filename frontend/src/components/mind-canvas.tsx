"use client";

import {
  CORE_PLANET_ORDER,
  PERSPECTIVE_LAB,
  PLANETS,
  type CorePlanetId,
  type LensId,
} from "@/lib/universe-data";

export interface CanvasFieldsState {
  fact: string;
  interp: string;
  emo: string;
  need: string;
  blank: string;
}

export interface CanvasEditedState {
  fact: boolean;
  interp: boolean;
  emo: boolean;
  need: boolean;
  blank: boolean;
}

export interface MindCanvasProps {
  fields: CanvasFieldsState;
  edited: CanvasEditedState;
  labMode: "friend" | "lens";
  labKey: string;
  liveConnected: boolean;
  confirming: boolean;
  confirmedServerRevision: number | null;
  onChangeField: (key: keyof CanvasFieldsState, value: string) => void;
  onAskFriend: (fid: CorePlanetId) => void;
  onSelectLens: (lid: LensId) => void;
  onAdoptSuggestion: (name: string, suggestion: string) => void;
  onBackDialogue: () => void;
  onConfirmAndGoKrn: () => void;
}

export function MindCanvas({
  fields,
  edited,
  labMode,
  labKey,
  liveConnected,
  confirming,
  confirmedServerRevision,
  onChangeField,
  onAskFriend,
  onSelectLens,
  onAdoptSuggestion,
  onBackDialogue,
  onConfirmAndGoKrn,
}: MindCanvasProps) {
  const labItem =
    labMode === "friend"
      ? PERSPECTIVE_LAB.friends[(labKey as CorePlanetId) in PERSPECTIVE_LAB.friends ? (labKey as CorePlanetId) : "amber"]
      : PERSPECTIVE_LAB.lenses[(labKey as LensId) in PERSPECTIVE_LAB.lenses ? (labKey as LensId) : "gentle"];

  return (
    <section id="screen-canvas" className="screen active" aria-label="心象画布与视角实验室">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">心象画布 × 视角实验室</h2>
              <span className="screen-ornament">Mind Scrapbook &amp; Perspective Lab</span>
            </div>
            <p className="screen-head-desc">
              五张不同材质的彩色纸条帮你将「事实、解释、情绪、需求」轻轻分栏；「留白」永远合法可空。
              {liveConnected && confirmedServerRevision !== null ? ` · 已核对云端版本 v${confirmedServerRevision}` : ""}
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button id="canvas-back-dialogue" className="btn-paper-secondary" type="button" onClick={onBackDialogue}>
              回到谈心簿补充
            </button>
            <button
              id="canvas-to-krn"
              className="btn-planet-primary"
              type="button"
              disabled={confirming}
              onClick={onConfirmAndGoKrn}
            >
              {confirming ? "正在确认四栏…" : "整理好了 · 去折 K/R/N 卡片"}
            </button>
          </div>
        </div>

        <div className="canvas-scrapbook-stage">
          <svg id="canvas-links-svg" className="canvas-links-svg" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 355 96 C 405 72, 425 118, 452 96" fill="none" stroke="#C6933E" strokeWidth="2" strokeDasharray="6 6" opacity="0.48" />
            <path d="M 755 96 C 805 72, 825 118, 852 96" fill="none" stroke="#7260CC" strokeWidth="2" strokeDasharray="6 6" opacity="0.48" />
            <path d="M 595 190 C 520 226, 360 206, 260 236" fill="none" stroke="#1C8E6E" strokeWidth="2" strokeDasharray="6 6" opacity="0.45" />
            <path d="M 390 302 C 425 282, 455 322, 490 302" fill="none" stroke="#7449B8" strokeWidth="2" strokeDasharray="6 6" opacity="0.45" />
          </svg>

          <div className="canvas-scrapbook-grid">
            {/* 1. Fact */}
            <div className={`canvas-slip slip-fact deckle-note ruled-paper${edited.fact ? " is-edited" : ""}`}>
              <img className="washi-tape slip-washi" src="/stationery/washi-gold-botanical.svg" alt="" aria-hidden="true" />
              <div className="slip-head">
                <div className="slip-title-group">
                  <img className="slip-vignette-img die-cut-sm" src="/art/canvas_vignette_fact.webp" alt="" />
                  <h3 className="slip-title">事实</h3>
                </div>
                <div className="slip-stamps-group">
                  <span className="edited-stamp">你改过</span>
                  <span className="rubber-stamp ink-brass">对话摘录</span>
                </div>
              </div>
              <textarea
                id="canvas-fact-input"
                className="slip-textarea"
                aria-label="事实"
                value={fields.fact}
                onChange={(e) => onChangeField("fact", e.target.value)}
              />
            </div>

            {/* 2. Interpretation */}
            <div className={`canvas-slip slip-interp stamp-perforated${edited.interp ? " is-edited" : ""}`}>
              <img className="slip-pin" src="/stationery/star-pin.svg" alt="" aria-hidden="true" />
              <div className="slip-head">
                <div className="slip-title-group">
                  <img className="slip-vignette-img die-cut-sm" src="/art/canvas_vignette_interp.webp" alt="" />
                  <h3 className="slip-title">我的解释</h3>
                </div>
                <div className="slip-stamps-group">
                  <span className="edited-stamp">你改过</span>
                  <span className="rubber-stamp ink-lav">可随时改写</span>
                </div>
              </div>
              <textarea
                id="canvas-interp-input"
                className="slip-textarea"
                aria-label="我的解释"
                value={fields.interp}
                onChange={(e) => onChangeField("interp", e.target.value)}
              />
            </div>

            {/* 3. Emotion */}
            <div className={`canvas-slip slip-emo deckle-note${edited.emo ? " is-edited" : ""}`}>
              <img className="washi-tape slip-washi" src="/stationery/washi-rose-stripe.svg" alt="" aria-hidden="true" />
              <div className="slip-head">
                <div className="slip-title-group">
                  <img className="slip-vignette-img die-cut-sm" src="/art/canvas_vignette_emo.webp" alt="" />
                  <h3 className="slip-title">情绪</h3>
                </div>
                <div className="slip-stamps-group">
                  <span className="edited-stamp">你改过</span>
                  <span className="rubber-stamp ink-peach">真实感受</span>
                </div>
              </div>
              <textarea
                id="canvas-emo-input"
                className="slip-textarea"
                aria-label="情绪"
                value={fields.emo}
                onChange={(e) => onChangeField("emo", e.target.value)}
              />
            </div>

            {/* 4. Need */}
            <div className={`canvas-slip slip-need frame-stitched-9slice${edited.need ? " is-edited" : ""}`}>
              <img className="washi-tape slip-washi" src="/stationery/washi-mint-aurora.svg" alt="" aria-hidden="true" />
              <div className="slip-head">
                <div className="slip-title-group">
                  <img className="slip-vignette-img die-cut-sm" src="/art/canvas_vignette_need.webp" alt="" />
                  <h3 className="slip-title">我真正需要</h3>
                </div>
                <div className="slip-stamps-group">
                  <span className="edited-stamp">你改过</span>
                  <span className="rubber-stamp ink-mint">内在愿望</span>
                </div>
              </div>
              <textarea
                id="canvas-need-input"
                className="slip-textarea"
                aria-label="我真正需要"
                value={fields.need}
                onChange={(e) => onChangeField("need", e.target.value)}
              />
            </div>

            {/* 5. Blank Space */}
            <div className={`canvas-slip slip-blank vellum-paper${edited.blank ? " is-edited" : ""}`}>
              <img className="slip-clip" src="/stationery/brass-clip.svg" alt="" aria-hidden="true" />
              <div className="slip-head">
                <div className="slip-title-group">
                  <img className="slip-vignette-img die-cut-sm" src="/art/canvas_vignette_blank.webp" alt="" />
                  <h3 className="slip-title">留白 · 还没想清楚也没关系</h3>
                </div>
                <div className="slip-stamps-group">
                  <span className="edited-stamp">你改过</span>
                  <span className="rubber-stamp ink-plum">允许留空保存</span>
                </div>
              </div>
              <textarea
                id="canvas-blank-input"
                className="slip-textarea"
                aria-label="留白"
                value={fields.blank}
                onChange={(e) => onChangeField("blank", e.target.value)}
                placeholder="这张硫酸纸永远允许留空。如果有说不清的情绪碎片、或暂时不想碰的角落，可以先放这里，也可以什么都不写。"
              />
            </div>
          </div>
        </div>

        {/* 4-Friend + 4-Lens Perspective Lab Tray */}
        <div className="perspective-lab-tray">
          <div className="lab-medallions-group">
            <span className="lab-row-label">请四位旅伴换个角度看看</span>
            <div className="lab-medallions-row" id="lab-friends-row">
              {CORE_PLANET_ORDER.map((pid) => {
                const pl = PLANETS[pid];
                const active = labMode === "friend" && labKey === pid;
                return (
                  <button
                    key={pid}
                    className={`lab-chip-btn${active ? " active" : ""}`}
                    data-friend-lab={pid}
                    type="button"
                    onClick={() => onAskFriend(pid)}
                  >
                    <img src={pl.avatarImg} alt="" />
                    <span>{pl.companionName}</span>
                  </button>
                );
              })}
            </div>
            <span className="lab-row-label">或切换四枚经典观察透镜</span>
            <div className="lab-medallions-row" id="lab-lenses-row">
              {(
                [
                  { id: "self", label: "自己视角", img: "/art/lens_self.webp" },
                  { id: "observer", label: "旁观镜头", img: "/art/lens_observer.webp" },
                  { id: "future", label: "两周以后", img: "/art/lens_future.webp" },
                  { id: "gentle", label: "更温柔地看", img: "/art/lens_gentle.webp" },
                ] as const
              ).map((lens) => {
                const active = labMode === "lens" && labKey === lens.id;
                return (
                  <button
                    key={lens.id}
                    className={`lab-chip-btn${active ? " active" : ""}`}
                    data-lens-lab={lens.id}
                    type="button"
                    onClick={() => onSelectLens(lens.id)}
                  >
                    <img src={lens.img} alt="" />
                    <span>{lens.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lab-whisper-output">
            <div className="lab-whisper-head">
              <span className="rubber-stamp ink-lav" id="lab-whisper-tag">
                {labItem.name} · {labItem.tag}
              </span>
              <button
                id="lab-adopt-suggestion"
                className="btn-soft-ghost"
                type="button"
                onClick={() => onAdoptSuggestion(labItem.name, labItem.suggestion)}
              >
                借一句放进「我的解释」
              </button>
            </div>
            <p id="lab-whisper-quote" className="lab-whisper-quote">{labItem.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
