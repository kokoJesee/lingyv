"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  CORE_PLANET_ORDER,
  EXTRA_COMPANIONS,
  MOOD_CLOUDS,
  PLANETS,
  type ChatMessageItem,
  type ClueItem,
  type CorePlanetId,
  type DialogueCompKey,
  type WeatherMode,
} from "@/lib/universe-data";
import type { CompanionReply } from "@/lib/companion-client";

export interface CompanionDialogueProps {
  dialogueComp: DialogueCompKey;
  activePlanetId: CorePlanetId;
  customCompName: string;
  activeMood: string;
  messages: ChatMessageItem[];
  clues: ClueItem[];
  productEnabled: boolean;
  liveEnabled: boolean;
  authenticated: boolean;
  pending: boolean;
  liveError: string;
  memoryRefs: CompanionReply["memory_refs"];
  modelConsent: boolean;
  useMemories: boolean;
  onSelectComp: (comp: DialogueCompKey) => void;
  onSaveCustomComp: (name: string) => void;
  onSelectMood: (moodId: string, weather: WeatherMode, replyHint: string) => void;
  onSendMessage: (text: string) => void;
  onSetModelConsent: (val: boolean) => void;
  onSetUseMemories: (val: boolean) => void;
  onToggleMode: () => void;
  onOpenPassport: () => void;
  onStopToCanvas: () => void;
  onShowToast: (msg: string) => void;
}

export function getDialogueMeta(dialogueComp: DialogueCompKey, activePlanetId: CorePlanetId, customCompName: string) {
  if (dialogueComp === "custom" && customCompName) {
    const base = PLANETS[activePlanetId] || PLANETS.peach;
    return {
      planetId: base.id,
      name: customCompName,
      sub: `${base.name} · 专属自定义旅伴`,
      avatar: base.avatarImg,
      sceneImg: base.sceneImg,
      washiImg: base.washiImg,
    };
  }
  if (dialogueComp === "weilan" || dialogueComp === "qiyu") {
    const ex = EXTRA_COMPANIONS[dialogueComp];
    const pl = PLANETS[ex.planet];
    return {
      planetId: pl.id,
      name: ex.name,
      sub: `${pl.name} · ${ex.species}`,
      avatar: ex.avatarImg,
      sceneImg: pl.sceneImg,
      washiImg: pl.washiImg,
    };
  }
  const pl = PLANETS[dialogueComp as CorePlanetId] || PLANETS.peach;
  return {
    planetId: pl.id,
    name: pl.companionName,
    sub: `${pl.name} · ${pl.subtitle}`,
    avatar: pl.avatarImg,
    sceneImg: pl.sceneImg,
    washiImg: pl.washiImg,
  };
}

export function CompanionDialogue({
  dialogueComp,
  activePlanetId,
  customCompName,
  activeMood,
  messages,
  clues,
  productEnabled,
  liveEnabled,
  authenticated,
  pending,
  liveError,
  memoryRefs,
  modelConsent,
  useMemories,
  onSelectComp,
  onSaveCustomComp,
  onSelectMood,
  onSendMessage,
  onSetModelConsent,
  onSetUseMemories,
  onToggleMode,
  onOpenPassport,
  onStopToCanvas,
  onShowToast,
}: CompanionDialogueProps) {
  const [inputText, setInputText] = useState("");
  const [showCustomBar, setShowCustomBar] = useState(false);
  const [customDraft, setCustomDraft] = useState(customCompName);
  const [listening, setListening] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const meta = getDialogueMeta(dialogueComp, activePlanetId, customCompName);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages.length, dialogueComp]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const val = inputText.trim();
    if (!val || pending) return;
    if (liveEnabled && (!authenticated || !modelConsent)) return;
    onSendMessage(val);
    setInputText("");
  }

  function handleVoiceSimulate() {
    setListening(true);
    setInputText("其实我今天只是很想被认真听完，不想立刻被要求想出解决方案。");
    inputRef.current?.focus();
    window.setTimeout(() => setListening(false), 900);
    onShowToast("语音光球已帮你把这句话轻柔落到纸面");
  }

  function handleCustomSave() {
    const nm = customDraft.trim();
    if (!nm) {
      onShowToast("先给专属旅伴起个喜欢的名字吧");
      return;
    }
    onSaveCustomComp(nm);
    setShowCustomBar(false);
  }

  const sendDisabled = pending || !inputText.trim() || (liveEnabled && (!authenticated || !modelConsent));

  return (
    <section id="screen-dialogue" className="screen active" aria-label="旅伴对话">
      <div className="journal-spread">
        <div className="journal-spread-paper paper-grain" aria-hidden="true" />
        <div className="screen-head-bar">
          <div>
            <div className="screen-head-title-group">
              <h2 className="screen-title">旅伴对话 · 多彩星球谈心簿</h2>
              <span className="screen-ornament">Companion Field Diary</span>
            </div>
            <p className="screen-head-desc">切换旅伴同步切换星球配色、生态视窗与胶带；聊到想整理时由你主动「喊停」进入画布。</p>
          </div>
          {productEnabled && (
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <span className="rubber-stamp ink-mint">{liveEnabled ? "已接账号支持" : "本地绘本演示"}</span>
              <button className="btn-soft-ghost" type="button" disabled={pending} onClick={onToggleMode}>
                {liveEnabled ? "切回本地演示" : "切到账号真实对话"}
              </button>
            </div>
          )}
        </div>

        {/* Companion Switcher Ribbon (4 Core + 2 Visiting + Custom) */}
        <div id="dialogue-comp-ribbon" className="companion-ribbon" role="group" aria-label="选择谈心旅伴">
          {CORE_PLANET_ORDER.map((pid) => {
            const p = PLANETS[pid];
            return (
              <button
                key={pid}
                className={`comp-pill-btn${dialogueComp === pid ? " active" : ""}`}
                data-comp={pid}
                type="button"
                onClick={() => onSelectComp(pid)}
              >
                <img src={p.avatarImg} alt="" />
                <span>{p.companionName} · {p.name}</span>
              </button>
            );
          })}
          <button
            className={`comp-pill-btn${dialogueComp === "weilan" ? " active" : ""}`}
            data-extra-comp="weilan"
            type="button"
            onClick={() => onSelectComp("weilan")}
          >
            <img src={EXTRA_COMPANIONS.weilan.avatarImg} alt="" />
            <span>未蓝 · 访客</span>
          </button>
          <button
            className={`comp-pill-btn${dialogueComp === "qiyu" ? " active" : ""}`}
            data-extra-comp="qiyu"
            type="button"
            onClick={() => onSelectComp("qiyu")}
          >
            <img src={EXTRA_COMPANIONS.qiyu.avatarImg} alt="" />
            <span>栖雨 · 访客</span>
          </button>
          <button
            id="custom-comp-toggle"
            className={`comp-pill-btn${dialogueComp === "custom" ? " active" : ""}`}
            type="button"
            onClick={() => setShowCustomBar((v) => !v)}
          >
            <img className="ui-icon sm" src="/icons/add.svg" alt="" style={{ width: 16, height: 16 }} />
            <span>{dialogueComp === "custom" && customCompName ? `${customCompName} · 专属` : "自定义旅伴"}</span>
          </button>
        </div>

        {showCustomBar && (
          <div id="custom-comp-bar" style={{ display: "flex", marginBottom: 14, gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              id="custom-comp-name"
              className="paper-input"
              style={{ maxWidth: 240 }}
              type="text"
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              placeholder="给你的专属旅伴起个名字（如：阿苔）"
            />
            <button id="custom-comp-save" className="btn-planet-primary" type="button" onClick={handleCustomSave}>
              邀请登岛
            </button>
          </div>
        )}

        <div className="spread-two-col">
          {/* Left Folio: Arched Live Biome Porthole + 5 Mood Clouds + Torn Clue Slip */}
          <div className="dialogue-left-folio">
            <div className="biome-porthole">
              <img id="dialogue-porthole-bg" className="biome-porthole-bg" data-parallax="0.3" src={meta.sceneImg} alt="旅伴所在星球生态" />
              <img id="dialogue-porthole-avatar" className="biome-porthole-companion die-cut" src={meta.avatar} alt="当前旅伴" />
              <div className="biome-porthole-caption">
                <strong id="dialogue-porthole-title">{meta.name}</strong>
                <span id="dialogue-porthole-sub">{meta.sub}</span>
              </div>
            </div>

            <div id="mood-cloud-tray" className="mood-cloud-tray" role="group" aria-label="点选情绪云联动星球天色">
              {MOOD_CLOUDS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mood-cloud-btn${activeMood === m.id ? " active" : ""}`}
                  onClick={() => onSelectMood(m.id, m.weather, m.replyHint)}
                >
                  <img className="die-cut-sm" src={m.img} alt="" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <div className="dialogue-clue-slip deckle-note ruled-paper">
              <img id="dialogue-clue-washi" className="washi-tape dialogue-clue-washi" src={meta.washiImg} alt="" aria-hidden="true" />
              <div className="clue-slip-head">
                <h3 className="clue-slip-title">随手记下的纸条线索</h3>
                <span className="rubber-stamp ink-mint">{liveEnabled && authenticated ? "关联当前会话" : "仅存本机手账"}</span>
              </div>
              <ul id="dialogue-clue-list" className="clue-items-list">
                {clues.map((c, idx) => (
                  <li key={`${c.src}-${idx}`}>
                    <span className="clue-src-tag">{c.src}</span>
                    <span>{c.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Folio: Stitched Cotton Dialogue Thread */}
          <div className="dialogue-right-folio">
            {liveEnabled && !authenticated && (
              <div className="live-mode-ribbon" role="status">
                <span><strong>真实旅伴对话</strong> 需要先在登岛护照中登录自己的账号，也可以切换本地演示。</span>
                <button className="btn-soft-ghost" type="button" onClick={onOpenPassport}>打开登岛护照登录</button>
              </div>
            )}

            <div className="chat-thread-shell">
              <div className="chat-thread-backdrop frame-stitched-9slice" aria-hidden="true" />
              <div id="chat-letter-thread" ref={threadRef} className="chat-letter-thread">
                {messages.map((m, idx) => (
                  <div key={idx} className={`chat-bubble ${m.who}`}>
                    <div className="chat-bubble-meta">
                      <span>{m.who === "user" ? "我" : meta.name}</span>
                      <span className="tabular-nums">{m.time}</span>
                    </div>
                    <div>{m.text}</div>
                  </div>
                ))}
              </div>
            </div>

            {liveEnabled && authenticated && (
              <div className="live-consent-stack">
                <label className="live-consent-check">
                  <input
                    type="checkbox"
                    checked={useMemories}
                    disabled={pending}
                    onChange={(e) => {
                      onSetUseMemories(e.target.checked);
                      onSetModelConsent(false);
                    }}
                  />
                  <span>本轮允许参考我已授权未来使用的记忆罐经历卡（关闭时仅延续当前对话）。</span>
                </label>
                <label className="live-consent-check">
                  <input
                    type="checkbox"
                    checked={modelConsent}
                    disabled={pending}
                    onChange={(e) => onSetModelConsent(e.target.checked)}
                  />
                  <span>
                    同意将本次内容与当前会话{useMemories ? "（含已授权记忆罐）" : ""}发送给模型生成自然回应（未经专业审核）。
                  </span>
                </label>
                {memoryRefs.length > 0 && (
                  <p className="live-status-note">
                    本轮已参考 {memoryRefs.length} 张已授权经历卡：{memoryRefs.map((r) => r.title || r.card_id).join(" · ")}
                  </p>
                )}
              </div>
            )}

            <form id="chat-composer-form" className="chat-composer-row" onSubmit={handleSubmit}>
              <button
                id="voice-orb-btn"
                className={`voice-orb-btn${listening ? " listening" : ""}`}
                type="button"
                aria-label="语音轻诉模拟"
                onClick={handleVoiceSimulate}
              >
                <img className="voice-orb-img" src="/art/icon_mic_orb.webp" alt="" />
              </button>
              <input
                ref={inputRef}
                id="chat-message-input"
                className="chat-input"
                type="text"
                value={inputText}
                disabled={pending || (liveEnabled && !authenticated)}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`想对${meta.name}说什么都可以，哪怕只发半句话……`}
              />
              <button className="btn-planet-primary" type="submit" disabled={sendDisabled}>
                <img className="ui-icon sm cream" src="/icons/send.svg" alt="" />
                <span>{pending ? "回应中…" : "递给旅伴"}</span>
              </button>
            </form>

            {liveError && <p className="live-error-note" role="alert">{liveError}</p>}

            <div className="dialogue-stop-row">
              <span className="rubber-stamp ink-plum">对话由你掌控 · 随时可以喊停</span>
              <button id="dialogue-stop-to-canvas" className="wax-stop-btn" type="button" onClick={onStopToCanvas}>
                <img src="/art/seal_keep_gold.webp" alt="" />
                <span>喊停 · 铺成心象画布</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
