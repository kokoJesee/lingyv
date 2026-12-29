"use client";

import { useRef } from "react";
import {
  KRN_PROMPTS_BY_PLANET,
  MICRO_ACTIONS,
  PLANETS,
  type CorePlanetId,
  type KrnKey,
} from "@/lib/universe-data";

export interface KrnTextsState {
  keep: string;
  release: string;
  next: string;
}

export interface KrnCardsProps {
  activeKrn: KrnKey;
  krnTexts: KrnTextsState;
  krnPeekPlanet: CorePlanetId;
  selectedMicroAction: string | null;
  liveConnected: boolean;
  rememberForFuture: boolean;
  sealing: boolean;
  onSelectKrn: (key: KrnKey) => void;
  onChangeText: (key: KrnKey, value: string) => void;
  onPickMicroAction: (id: string, text: string) => void;
  onSwitchPeekPlanet: () => void;
  onSetRememberForFuture: (val: boolean) => void;
  onSeal: (sealButtonEl: HTMLButtonElement | null) => void;
  onGoArchive: () => void;
  onOpenBridge: () => void;
  onShowToast: (msg: string) => void;
}

export function KrnCards({
  activeKrn,
  krnTexts,
  krnPeekPlanet,
  selectedMicroAction,
  liveConnected,
  rememberForFuture,
  sealing,
  onSelectKrn,
  onChangeText,
  onPickMicroAction,
  onSwitchPeekPlanet,
  onSetRememberForFuture,
  onSeal,
  onGoArchive,
  onOpenBridge,
  onShowToast,
}: KrnCardsProps) {
  const sealBtnRef = useRef<HTMLButtonElement>(null);
  const keepInputRef = useRef<HTMLTextAreaElement>(null);
  const releaseInputRef = useRef<HTMLTextAreaElement>(null);
  const nextInputRef = useRef<HTMLTextAreaElement>(null);

  const peekPlanet = PLANETS[krnPeekPlanet] || PLANETS.amber;
  const prompts = KRN_PROMPTS_BY_PLANET[krnPeekPlanet] || KRN_PROMPTS_BY_PLANET.amber;

  function focusPromptCard(prompt: string) {
    if (prompt.startsWith("Keep")) {
      onSelectKrn("keep");
      keepInputRef.current?.focus();
    } else if (prompt.startsWith("Release")) {
      onSelectKrn("release");
      releaseInputRef.current?.focus();
    } else {
      onSelectKrn("next");
      nextInputRef.current?.focus();
    }
    onShowToast("已为你翻开对应收藏卡");
  }

  return (
    <section id="screen-krn" className="screen active" aria-label="KRN 体验卡与现实微行动">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">K/R/N 体验卡 · 现实微行动</h2>
              <span className="screen-ornament">Keep · Release · Next</span>
            </div>
            <p className="screen-head-desc">点击展开左中右三张叠放收藏卡；「放下」严格仅轻放不写入长期记忆，「向前」允许选择今晚先歇着。</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {liveConnected && (
              <label className="live-consent-check" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={rememberForFuture}
                  disabled={sealing}
                  onChange={(e) => onSetRememberForFuture(e.target.checked)}
                />
                <span>允许 Keep 经历卡用于未来对话</span>
              </label>
            )}
            <button
              ref={sealBtnRef}
              id="krn-seal-btn"
              className="btn-planet-primary"
              type="button"
              disabled={sealing}
              onClick={() => onSeal(sealBtnRef.current)}
            >
              <img className="ui-icon sm cream" src="/icons/sparkle.svg" alt="" />
              <span>{sealing ? "正在落印封缄…" : "盖上火漆印 · 收进今日星海"}</span>
            </button>
          </div>
        </div>

        <div className="krn-stage-wrap">
          {/* Eased Overlapping Fanned Collectible Cards */}
          <div className="krn-fan-deck" id="krn-fan-deck">
            {/* KEEP */}
            <article
              className={`krn-card${activeKrn === "keep" ? " active" : ""}`}
              data-krn="keep"
              onClick={() => onSelectKrn("keep")}
            >
              <div className="krn-art-banner">
                <img className="krn-art-img die-cut-sm" src="/art/krn_art_keep.webp" alt="Keep 星光珍藏" />
                <div>
                  <h3 className="krn-card-title">Keep · 留下</h3>
                  <span className="krn-card-en">Heirloom Stamp</span>
                </div>
              </div>
              <textarea
                ref={keepInputRef}
                id="krn-keep-input"
                className="krn-textarea"
                aria-label="Keep 留下"
                value={krnTexts.keep}
                onChange={(e) => onChangeText("keep", e.target.value)}
              />
              <div className="krn-card-footer">
                <span className="rubber-stamp ink-brass">存入记忆罐与星海</span>
              </div>
              <img className="krn-seal-img" src="/art/seal_keep_gold.webp" alt="金色火漆印" />
            </article>

            {/* RELEASE */}
            <article
              className={`krn-card${activeKrn === "release" ? " active" : ""}`}
              data-krn="release"
              onClick={() => onSelectKrn("release")}
            >
              <div className="krn-art-banner">
                <img className="krn-art-img die-cut-sm" src="/art/krn_art_release.webp" alt="Release 轻放云笺" />
                <div>
                  <h3 className="krn-card-title">Release · 放下</h3>
                  <span className="krn-card-en">Drifting Cloud</span>
                </div>
              </div>
              <div className="release-no-memory-ribbon">
                <img className="ui-icon sm lav" src="/icons/lock.svg" alt="" />
                <span>仅轻放 · 绝不写入长期记忆</span>
              </div>
              <textarea
                ref={releaseInputRef}
                id="krn-release-input"
                className="krn-textarea"
                aria-label="Release 放下"
                value={krnTexts.release}
                onChange={(e) => onChangeText("release", e.target.value)}
              />
              <div className="krn-card-footer">
                <span className="rubber-stamp ink-lav">不入记忆罐</span>
              </div>
              <img className="krn-seal-img" src="/art/seal_release_lav.webp" alt="月紫火漆印" />
            </article>

            {/* NEXT */}
            <article
              className={`krn-card${activeKrn === "next" ? " active" : ""}`}
              data-krn="next"
              onClick={() => onSelectKrn("next")}
            >
              <div className="krn-art-banner">
                <img className="krn-art-img die-cut-sm" src="/art/krn_art_next.webp" alt="Next 现实小步" />
                <div>
                  <h3 className="krn-card-title">Next · 向前</h3>
                  <span className="krn-card-en">Real-World Step</span>
                </div>
              </div>
              <textarea
                ref={nextInputRef}
                id="krn-next-input"
                className="krn-textarea"
                aria-label="Next 向前"
                value={krnTexts.next}
                onChange={(e) => onChangeText("next", e.target.value)}
              />
              <div className="micro-action-strip">
                <span className="micro-action-label">现实微行动 · 2 分钟低门槛小步子（零打卡压力）</span>
                <div id="micro-action-pills" className="micro-action-pills">
                  {MICRO_ACTIONS.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      className={`micro-action-btn${selectedMicroAction === act.id ? " picked" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPickMicroAction(act.id, act.text);
                      }}
                    >
                      {act.short}
                    </button>
                  ))}
                </div>
              </div>
              <div className="krn-card-footer">
                <span className="rubber-stamp ink-mint">走向真实世界</span>
              </div>
              <img className="krn-seal-img" src="/art/seal_next_mint.webp" alt="薄荷火漆印" />
            </article>
          </div>

          {/* Right Peeking Companion Prompt Pocket */}
          <aside className="krn-side-pocket">
            <div className="peek-pocket-card">
              <img id="krn-peek-img" className="peek-companion-img die-cut-sm" src={peekPlanet.peekImg} alt="探头旅伴书签" />
              <h3 className="peek-pocket-title" id="krn-peek-title">{peekPlanet.companionName}的灵感纸条口袋</h3>
              <div id="krn-prompt-list" className="peek-prompt-list">
                {prompts.map((prompt) => (
                  <button key={prompt} type="button" className="peek-prompt-btn" onClick={() => focusPromptCard(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
            <button id="krn-switch-peek-btn" className="btn-paper-secondary" type="button" onClick={onSwitchPeekPlanet}>
              换一位旅伴递纸条
            </button>
            <button id="krn-go-archive-btn" className="btn-soft-ghost" type="button" onClick={onGoArchive}>
              直接前往 2.5D 星海档案
            </button>
          </aside>
        </div>

        {/* Gentle Reality Support Bridge Bookmark Banner */}
        <div className="krn-bridge-bookmark">
          <img className="krn-bridge-thumb" src="/art/story_reality_bridge.webp" alt="推开手账门走向真实世界" />
          <div>
            <h3 className="krn-bridge-title">回到现实世界的温暖坐标 · 现实支持桥梁</h3>
            <p className="krn-bridge-desc">
              就像小王子最终离开狐狸走向真实的世界——收起手账后，随时可以联系现实里信得过的人，或查看 12356 / 12355 公益支持书签。
            </p>
          </div>
          <button id="krn-open-bridge-btn" className="btn-planet-primary" type="button" onClick={onOpenBridge}>
            打开现实支持桥梁
          </button>
        </div>
      </div>
    </section>
  );
}
