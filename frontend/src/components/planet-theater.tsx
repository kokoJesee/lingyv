"use client";

import { useState } from "react";
import {
  BADGES,
  CHARACTER_STORIES,
  CORE_PLANET_ORDER,
  PLANETS,
  RASHOMON_STORIES,
  SAFE_THEATER_PRESETS,
  type CorePlanetId,
  type RashomonId,
  type StoryMode,
} from "@/lib/universe-data";

export interface PlanetTheaterProps {
  activePlanetId: CorePlanetId;
  storyMode: StoryMode;
  storyBeats: Record<CorePlanetId, string>;
  unlockedBadges: string[];
  rashomonId: RashomonId;
  rashomonPicked: CorePlanetId[];
  onSelectPlanet: (pid: CorePlanetId) => void;
  onSetStoryMode: (mode: StoryMode) => void;
  onChooseStoryOption: (idx: number) => void;
  onReplayStory: () => void;
  onGoDialogueWithPlanet: (pid: CorePlanetId) => void;
  onGoCanvas: (payload?: { fact?: string; interp?: string; toast?: string }) => void;
  onSelectRashomonId: (id: RashomonId) => void;
  onPickRashomonVoice: (pid: CorePlanetId) => void;
  onShowToast: (msg: string) => void;
}

export function PlanetTheater({
  activePlanetId,
  storyMode,
  storyBeats,
  unlockedBadges,
  rashomonId,
  rashomonPicked,
  onSelectPlanet,
  onSetStoryMode,
  onChooseStoryOption,
  onReplayStory,
  onGoDialogueWithPlanet,
  onGoCanvas,
  onSelectRashomonId,
  onPickRashomonVoice,
  onShowToast,
}: PlanetTheaterProps) {
  const [safePresetId, setSafePresetId] = useState<string>(SAFE_THEATER_PRESETS[0].id);
  const [safeInput, setSafeInput] = useState<string>(SAFE_THEATER_PRESETS[0].text);
  const [safeCustomEchoes, setSafeCustomEchoes] = useState<Record<CorePlanetId, string> | null>(null);

  const planet = PLANETS[activePlanetId];
  const story = CHARACTER_STORIES[activePlanetId];
  const beatKey = storyBeats[activePlanetId] || "start";
  const beat = story.beats[beatKey] || story.beats.start;

  const rashomon = RASHOMON_STORIES[rashomonId];
  const rPair = rashomonPicked.length >= 2 ? [rashomon.voices[rashomonPicked[0]], rashomon.voices[rashomonPicked[1]]] : null;

  const activePreset = SAFE_THEATER_PRESETS.find((p) => p.id === safePresetId) ?? SAFE_THEATER_PRESETS[0];
  const echoes = safeCustomEchoes ?? activePreset.echoes;

  function handleSafeReflect() {
    const raw = safeInput.trim();
    if (!raw) {
      onShowToast("先写下哪怕半句你想放在舞台上的片段吧");
      return;
    }
    const snippet = raw.length > 22 ? `${raw.slice(0, 22)}……` : raw;
    setSafeCustomEchoes({
      peach: `谢谢你把「${snippet}」放上舞台。你不需要把这句感受修剪得多懂事，先在云岚露台歇口气。`,
      amber: `单看你写的「${snippet}」，先把已经发生的和脑补的后果划条线——别替还没发生的事提前扣自己分。`,
      mint: `比起反复琢磨「${snippet}」，不如待会去 K/R/N 选一件两分钟现实小动作，先让身体换个空气。`,
      lavender: "这件事哪怕今晚停在「还没想清楚」也完全合法。你的现实感受只留在这本本机手账里，不催你改变。",
    });
    onShowToast("四位旅伴已送来各自视角的回声（仅供参考）");
  }

  return (
    <section id="screen-theater" className="screen active" aria-label="星球剧场">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">星球剧场 · 漫游与故事分支</h2>
              <span className="screen-ornament">Controlled Story Theater</span>
            </div>
            <p className="screen-head-desc">伙伴故事与你的现实经历严格分区标注；每个分支都允许「暂不表态」，不强迫标准答案。</p>
          </div>

          <div className="story-mode-tabs" role="tablist" aria-label="切换故事模式">
            {(
              [
                { id: "character", label: "伙伴正在经历的事" },
                { id: "rashomon", label: "同一件事，四种看法" },
                { id: "safe", label: "我的故事安全剧场" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                className={`story-mode-btn${storyMode === tab.id ? " active" : ""}`}
                data-story-mode={tab.id}
                role="tab"
                aria-selected={storyMode === tab.id}
                type="button"
                onClick={() => onSetStoryMode(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Rainbow Planet Postcard Switchers */}
        <div className="theater-top-controls">
          <div className="planet-postcard-bar" role="group" aria-label="切换星球与旅伴">
            {CORE_PLANET_ORDER.map((pid) => {
              const p = PLANETS[pid];
              return (
                <button
                  key={pid}
                  className={`planet-postcard-btn${activePlanetId === pid ? " active" : ""}`}
                  data-p={pid}
                  type="button"
                  onClick={() => onSelectPlanet(pid)}
                >
                  <img className="planet-postcard-avatar die-cut-sm" src={p.avatarImg} alt={p.companionName} />
                  <span>
                    <span className="planet-postcard-name">{p.name} · {p.companionName}</span>
                    <span className="planet-postcard-role">{p.species} · {p.subtitle.split(" · ")[0]}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MODE 1: Character Branching Stories */}
        <div id="theater-mode-character" className={`theater-mode-panel${storyMode === "character" ? " active" : ""}`}>
          <div className="char-story-grid">
            <div className="theater-scenic-pane">
              <div className="scenic-window-box">
                <img id="theater-scene-img" className="scenic-backdrop-img" src={planet.sceneImg} alt="星球生态全景" />
                <div className="scenic-postcard-inset">
                  <img id="theater-postcard-img" src={story.postcardImg} alt="当前故事明信片" />
                  <span id="theater-postcard-caption" className="scenic-postcard-caption">{story.postcardCaption}</span>
                </div>
                <div className="scenic-state-bar">
                  <span className="scenic-state-pill">当前场景状态</span>
                  <span id="theater-scene-tag">{beat.sceneTag}</span>
                </div>
              </div>

              <div className="souvenir-shelf">
                <div className="souvenir-shelf-head">
                  <span>星球纪念徽章陈列架</span>
                  <span id="theater-badge-progress" className="tabular-nums">
                    已收集 {unlockedBadges.length} / {BADGES.length} 枚
                  </span>
                </div>
                <div id="theater-souvenir-row" className="souvenir-row">
                  {BADGES.map((b) => {
                    const unlocked = unlockedBadges.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        className={`souvenir-slot ${unlocked ? "unlocked" : "locked"}`}
                        title={unlocked ? b.note : "体验对应星球故事即可收集"}
                        onClick={() => {
                          if (unlocked) {
                            onShowToast(`${b.name}：${b.note}`);
                          } else if (b.planet === "rainbow") {
                            onSetStoryMode("rashomon");
                            onShowToast("在「同一件事，四种看法」中对照两位旅伴即可收集四色棱镜");
                          } else {
                            onSelectPlanet(b.planet);
                            onSetStoryMode("character");
                          }
                        }}
                      >
                        <img src={b.img} alt={b.name} />
                        <span>{b.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="story-vignette-col">
              <div className="vignette-card">
                <div className="vignette-speaker-row">
                  <span className="speaker-nameplate">
                    <img id="theater-speaker-avatar" src={planet.avatarImg} alt="" />
                    <span id="theater-speaker-name">{planet.companionName} · {planet.name}</span>
                  </span>
                  <span className="rubber-stamp ink-amber">星球故事线索 · 非个人诊断</span>
                </div>
                <h3 id="theater-story-title" className="story-beat-title">{story.title}</h3>
                <p id="theater-beat-prose" className="story-beat-prose">{beat.prose}</p>
                <p id="theater-beat-clue" className="story-clue-line">{beat.clue}</p>
              </div>

              <div id="theater-choice-list" className="choice-ticket-list">
                {beat.choices && beat.choices.length > 0 ? (
                  beat.choices.map((opt, idx) => (
                    <button
                      key={`${beatKey}-${idx}`}
                      type="button"
                      className="choice-ticket"
                      onClick={() => onChooseStoryOption(idx)}
                    >
                      <span className="choice-ticket-text">{opt.label}</span>
                      <span className="choice-ticket-tone">{opt.tone}</span>
                    </button>
                  ))
                ) : (
                  <div className="story-clue-line">
                    这段故事已在你的选择中圆满收尾。你可以切换其他三颗星球，或带着此刻灵感前往谈心簿与画布。
                  </div>
                )}
              </div>

              <div className="story-ending-actions">
                <button id="theater-replay-btn" className="btn-soft-ghost" type="button" onClick={onReplayStory}>
                  重新体验这段故事
                </button>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    id="theater-to-dialogue-btn"
                    className="btn-paper-secondary"
                    type="button"
                    onClick={() => onGoDialogueWithPlanet(activePlanetId)}
                  >
                    带着这份共鸣去谈心
                  </button>
                  <button
                    id="theater-to-canvas-btn"
                    className="btn-planet-primary"
                    type="button"
                    onClick={() => onGoCanvas()}
                  >
                    带进心象画布摊开
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MODE 2: Rashomon 4-Voice Shared Event Theater */}
        <div id="theater-mode-rashomon" className={`theater-mode-panel${storyMode === "rashomon" ? " active" : ""}`}>
          <div className="rashomon-top-banner">
            <img id="rashomon-scene-img" className="rashomon-scene-img" src={rashomon.img} alt="共同经历的事件场景" />
            <div>
              <h3 id="rashomon-event-title" className="rashomon-event-title">{rashomon.title}</h3>
              <p id="rashomon-event-fact" className="rashomon-event-fact">{rashomon.sharedFact}</p>
              <div className="rashomon-story-switch">
                <button
                  className={`rashomon-switch-btn${rashomonId === "market" ? " active" : ""}`}
                  data-rashomon-id="market"
                  type="button"
                  onClick={() => onSelectRashomonId("market")}
                >
                  事件一 · 市集骤雨的十秒安静
                </button>
                <button
                  className={`rashomon-switch-btn${rashomonId === "lake" ? " active" : ""}`}
                  data-rashomon-id="lake"
                  type="button"
                  onClick={() => onSelectRashomonId("lake")}
                >
                  事件二 · 湖畔晚霞野餐
                </button>
              </div>
            </div>
          </div>

          <div id="rashomon-voices-grid" className="rashomon-voices-grid">
            {CORE_PLANET_ORDER.map((pid) => {
              const v = rashomon.voices[pid];
              const picked = rashomonPicked.includes(pid);
              return (
                <button
                  key={pid}
                  type="button"
                  className={`voice-card${picked ? " selected" : ""}`}
                  data-vp={pid}
                  onClick={() => onPickRashomonVoice(pid)}
                >
                  <div className="voice-card-head">
                    <img className="die-cut-sm" src={v.avatar} alt={v.name} />
                    <div>
                      <span className="voice-card-name">{v.name}</span>
                      <span className="voice-card-angle">{v.angle}</span>
                    </div>
                  </div>
                  <p className="voice-card-quote">「{v.quote}」</p>
                  <span className="voice-card-pick-hint">{picked ? "已加入对照拼图" : "点击加入双重视角对照"}</span>
                </button>
              );
            })}
          </div>

          <div className="rashomon-mosaic-bar">
            <div>
              <h3 className="mosaic-col-title" id="mosaic-left-title">
                {rPair ? `共同事实 × ${rPair[0].name}与${rPair[1].name}各自看见的` : "共同事实与各自看见的切面"}
              </h3>
              <p className="mosaic-col-text" id="mosaic-left-text">
                {rPair
                  ? `${rPair[0].name}注意到：${rPair[0].noticed}；而${rPair[1].name}注意到：${rPair[1].noticed}。`
                  : "在上方任意点选两位旅伴的视角卡，看看同一阵雨里两人各自注意到了什么。"}
              </p>
            </div>
            <div>
              <h3 className="mosaic-col-title" id="mosaic-right-title">
                {rPair ? "未必如此 · 仍保留的未知空间" : "未必如此 · 尚未证实的空白"}
              </h3>
              <p className="mosaic-col-text" id="mosaic-right-text">
                {rPair
                  ? `${rPair[0].unknown}；同样，${rPair[1].unknown}。`
                  : "多视角碰撞不是为了统一标准答案，而是把「已经发生的事实」和「脑补的猜测」轻轻分开。"}
              </p>
            </div>
            <div className="mosaic-reward-col">
              <img className="mosaic-badge-img die-cut-sm" src="/art/badge_prism_four.webp" alt="四色棱镜徽章" />
              <button
                id="rashomon-to-canvas-btn"
                className="btn-planet-primary"
                type="button"
                onClick={() =>
                  onGoCanvas({
                    interp: "同一阵骤雨落在四个人肩上长出了四种理解——安静的那十秒，未必是在责怪我。",
                    toast: "已将多视角洞见轻柔带入心象画布",
                  })
                }
              >
                把洞见带进画布
              </button>
            </div>
          </div>
        </div>

        {/* MODE 3: User's Own Story Safe Theater */}
        <div id="theater-mode-safe" className={`theater-mode-panel${storyMode === "safe" ? " active" : ""}`}>
          <div className="safe-theater-layout">
            <div>
              <div className="safe-boundary-strip">
                <span className="rubber-stamp ink-mint">现实经历 · 仅留本机手账</span>
                <span className="rubber-stamp ink-lav">伙伴回应仅为类比参考</span>
              </div>
              <h3 className="story-beat-title">把今天心里打转的一件小事放上舞台</h3>
              <div id="safe-preset-list" className="safe-preset-list">
                {SAFE_THEATER_PRESETS.map((pre) => (
                  <button
                    key={pre.id}
                    type="button"
                    className={`safe-preset-btn${pre.id === safePresetId ? " active" : ""}`}
                    onClick={() => {
                      setSafePresetId(pre.id);
                      setSafeCustomEchoes(null);
                      setSafeInput(pre.text);
                    }}
                  >
                    {pre.label}
                  </button>
                ))}
              </div>
              <textarea
                id="safe-story-input"
                className="safe-story-textarea"
                value={safeInput}
                onChange={(e) => setSafeInput(e.target.value)}
                placeholder="也可以直接写下你真实发生的一句片段，不需要写得很完整……"
              />
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button id="safe-reflect-btn" className="btn-planet-primary" type="button" onClick={handleSafeReflect}>
                  听听四位旅伴怎么回声
                </button>
                <button
                  id="safe-handoff-canvas-btn"
                  className="btn-paper-secondary"
                  type="button"
                  onClick={() =>
                    onGoCanvas({
                      fact: safeInput.trim() || undefined,
                      toast: "已将你的现实片段带入心象画布（事实栏）",
                    })
                  }
                >
                  一键带入心象画布
                </button>
              </div>
            </div>

            <div>
              <h3 className="story-beat-title">四位旅伴的不说教回声</h3>
              <div id="safe-reflections-grid" className="safe-reflections-grid">
                {CORE_PLANET_ORDER.map((pid) => {
                  const pl = PLANETS[pid];
                  return (
                    <div key={pid} className="safe-echo-item" data-ep={pid}>
                      <div className="safe-echo-head">
                        <img className="die-cut-sm" src={pl.avatarImg} alt={pl.companionName} />
                        <strong>{pl.companionName} · {pl.name}</strong>
                      </div>
                      <p className="safe-echo-text">{echoes[pid]}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
