"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  PLANETS,
  REALITY_BRIDGE,
  type ArchiveEntry,
  type FollowupStatus,
  type MemoryGroup,
  type MemoryItem,
  type PlanetThemeId,
  type TrustedContact,
} from "@/lib/universe-data";
import { accountClient, type AccountClient, type AccountSession } from "@/lib/account-client";
import type { SupportNotice } from "@/lib/support-types";

export type OverlayKind = null | "detail" | "jar" | "passport" | "bridge";

export interface UniverseOverlaysProps {
  openOverlay: OverlayKind;
  planetTheme: PlanetThemeId;
  // Archive Detail Booklet
  detailEntry: ArchiveEntry | null;
  onUpdateFollowupStatus: (entryId: string, status: FollowupStatus) => void;
  onSaveFollowup: (entryId: string, text: string) => void;
  onDeleteArchiveEntry: (entryId: string) => void;
  // L2 Memory Jar
  memories: MemoryItem[];
  onToggleMemoryPause: (memId: string) => void;
  onDeleteMemory: (memId: string) => void;
  // Boarding Passport + Real Account Service
  passportNickname: string;
  onSavePassportNickname: (nick: string) => void;
  accountLiveEnabled: boolean;
  accountStatus: "loading" | "available" | "unavailable" | "disabled";
  accountSession: AccountSession;
  accountApi?: AccountClient;
  onAccountSessionChange: (next: AccountSession) => void;
  onRefreshAccount: () => void;
  // Reality Support Bridge
  bridgeContacts: TrustedContact[];
  bridgeTemplateIdx: number;
  supportNotice?: SupportNotice;
  onAddBridgeContact: (name: string, note: string) => void;
  onPickBridgeTemplate: (idx: number, tpl: string) => void;
  // General
  onOpenOverlay: (kind: OverlayKind) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

const MEMORY_GROUPS: readonly MemoryGroup[] = ["偏好边界", "进行中的事", "相处策略"];

export function UniverseOverlays({
  openOverlay,
  planetTheme,
  detailEntry,
  onUpdateFollowupStatus,
  onSaveFollowup,
  onDeleteArchiveEntry,
  memories,
  onToggleMemoryPause,
  onDeleteMemory,
  passportNickname,
  onSavePassportNickname,
  accountLiveEnabled,
  accountStatus,
  accountSession,
  accountApi = accountClient,
  onAccountSessionChange,
  onRefreshAccount,
  bridgeContacts,
  bridgeTemplateIdx,
  supportNotice,
  onAddBridgeContact,
  onPickBridgeTemplate,
  onOpenOverlay,
  onClose,
  onShowToast,
}: UniverseOverlaysProps) {
  // Detail Booklet local draft states
  const [followupDraft, setFollowupDraft] = useState("");
  const [deleteArmed, setDeleteArmed] = useState(false);

  // Passport local states
  const [nickDraft, setNickDraft] = useState(passportNickname);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authConsent, setAuthConsent] = useState(false);
  const [authPending, setAuthPending] = useState(false);
  const [authError, setAuthError] = useState("");
  const authAbort = useRef<AbortController | null>(null);

  // Bridge local contact inputs
  const [contactName, setContactName] = useState("");
  const [contactNote, setContactNote] = useState("");

  useEffect(() => {
    setFollowupDraft(detailEntry?.followup ?? "");
    setDeleteArmed(false);
  }, [detailEntry?.id, detailEntry?.followup, openOverlay]);

  useEffect(() => {
    setNickDraft(passportNickname);
    if (openOverlay !== "passport") {
      setPassword("");
      setAuthError("");
    }
  }, [passportNickname, openOverlay]);

  useEffect(() => () => authAbort.current?.abort(), []);

  async function handleAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (authPending || (authMode === "register" && !authConsent)) return;
    authAbort.current?.abort();
    const controller = new AbortController();
    authAbort.current = controller;
    setAuthPending(true);
    setAuthError("");
    try {
      const next = await accountApi[authMode]({ username, password, consent: true }, controller.signal);
      if (authAbort.current !== controller) return;
      setPassword("");
      setAuthConsent(false);
      onAccountSessionChange(next);
      onShowToast(authMode === "login" ? `欢迎回到星海，${next.user?.username ?? ""}` : `登岛护照已签发：${next.user?.username ?? ""}`);
      onClose();
    } catch (issue) {
      if (controller.signal.aborted || authAbort.current !== controller) return;
      setAuthError(issue instanceof Error ? issue.message : "暂时无法完成登录，请稍后再试。");
      setPassword("");
    } finally {
      if (authAbort.current === controller) authAbort.current = null;
      if (!controller.signal.aborted) setAuthPending(false);
    }
  }

  async function handleLogout() {
    if (authPending || !accountSession.user) return;
    authAbort.current?.abort();
    const controller = new AbortController();
    authAbort.current = controller;
    setAuthPending(true);
    setAuthError("");
    try {
      const next = await accountApi.logout(accountSession, controller.signal);
      if (authAbort.current !== controller) return;
      onAccountSessionChange(next);
      onShowToast("已安全退出当前账号空间");
      onClose();
    } catch (issue) {
      if (controller.signal.aborted || authAbort.current !== controller) return;
      setAuthError(issue instanceof Error ? issue.message : "暂时无法退出登录，请稍后再试。");
    } finally {
      if (authAbort.current === controller) authAbort.current = null;
      if (!controller.signal.aborted) setAuthPending(false);
    }
  }

  function handleDetailDeleteClick() {
    if (!detailEntry) return;
    if (!deleteArmed) {
      setDeleteArmed(true);
      return;
    }
    onDeleteArchiveEntry(detailEntry.id);
    setDeleteArmed(false);
  }

  function handleAddContact() {
    const nm = contactName.trim();
    if (!nm) {
      onShowToast("先填一个现实里信得过的人称呼吧");
      return;
    }
    onAddBridgeContact(nm, contactNote.trim());
    setContactName("");
    setContactNote("");
  }

  const detailPlanet = detailEntry ? PLANETS[detailEntry.planet] : PLANETS.peach;
  const passportPlanetText =
    planetTheme === "rainbow"
      ? "彩虹星海 · 四星漫游"
      : `${PLANETS[planetTheme]?.name ?? "彩虹星海"} · 四星漫游`;
  const curBridgeTpl = REALITY_BRIDGE.templates[bridgeTemplateIdx] ?? REALITY_BRIDGE.templates[0];

  return (
    <>
      <div
        id="overlay-scrim"
        className={`overlay-scrim${openOverlay ? " open" : ""}`}
        aria-hidden={openOverlay ? "false" : "true"}
        onClick={onClose}
      />

      {/* OVERLAY 1 · 缝线纪念小册抽屉 (Archive Detail Booklet) */}
      <aside
        id="archive-detail-drawer"
        className={`side-drawer${openOverlay === "detail" ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-drawer-title"
      >
        <div className="drawer-header">
          <div className="drawer-header-left">
            <img
              id="detail-landmark-thumb"
              style={{ width: 48, height: 48, objectFit: "contain" }}
              className="die-cut-sm"
              src={detailEntry?.landmarkImg ?? "/art/landmark_cottage.webp"}
              alt=""
            />
            <div>
              <h2 id="detail-drawer-title" className="drawer-title">
                {detailEntry?.title ?? "云岚露台的桃瓣茶"}
              </h2>
              <p id="detail-drawer-sub" className="drawer-sub tabular-nums">
                {detailEntry ? `${detailEntry.month} · ${detailEntry.date} · ${detailPlanet.name}` : "2026-11 · 云岚星"}
              </p>
            </div>
          </div>
          <button className="icon-close-btn" type="button" aria-label="关闭纪念小册" onClick={onClose}>
            <img className="ui-icon sm" src="/icons/close.svg" alt="" />
          </button>
        </div>

        <div className="drawer-body">
          <div className="detail-meta-strip">
            <span id="detail-source-stamp" className="rubber-stamp ink-brass">
              {detailEntry?.storySource ?? "云岚星 · 拾光对话与故事"}
            </span>
            <span className="rubber-stamp ink-mint">
              {detailEntry?.persistedCardId ? "账号经历卡已同步" : "本机真实封缄"}
            </span>
          </div>

          <div className="detail-krn-stack">
            <div className="detail-krn-row keep">
              <div className="detail-krn-label">
                <span>Keep · 留下</span>
                <span>已入星海</span>
              </div>
              <p id="detail-keep-body" className="detail-krn-body">{detailEntry?.keep ?? ""}</p>
            </div>
            <div className="detail-krn-row release">
              <div className="detail-krn-label">
                <span>Release · 放下</span>
                <span>未入记忆罐</span>
              </div>
              <p id="detail-release-body" className="detail-krn-body">{detailEntry?.release ?? ""}</p>
            </div>
            <div className="detail-krn-row next">
              <div className="detail-krn-label">
                <span>Next · 现实一小步</span>
                <span>无打卡压力</span>
              </div>
              <p id="detail-next-body" className="detail-krn-body">{detailEntry?.next ?? ""}</p>
            </div>
          </div>

          <div className="followup-box">
            <div className="detail-krn-label" style={{ color: "var(--ink-primary)", marginBottom: 0 }}>
              <span>「后来呢？」现实回访补记</span>
            </div>
            <div id="followup-status-chips" className="followup-chips">
              {(
                [
                  { id: "tried", label: "试了一小步" },
                  { id: "adapted", label: "换了个方式" },
                  { id: "resting", label: "先歇着也没关系" },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  className={`followup-chip${detailEntry?.followupStatus === chip.id ? " active" : ""}`}
                  data-fstatus={chip.id}
                  type="button"
                  onClick={() => detailEntry && onUpdateFollowupStatus(detailEntry.id, chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <textarea
              id="detail-followup-input"
              className="followup-textarea"
              value={followupDraft}
              onChange={(e) => setFollowupDraft(e.target.value)}
              placeholder="过几天回来，随手补一句后来发生了什么……"
            />
            <button
              id="detail-save-followup"
              className="btn-planet-primary"
              type="button"
              onClick={() => detailEntry && onSaveFollowup(detailEntry.id, followupDraft)}
            >
              保存「后来呢？」补记
            </button>
          </div>

          <div className="detail-footer-actions">
            <button id="detail-delete-btn" className="mini-action-btn danger" type="button" onClick={handleDetailDeleteClick}>
              <img className="ui-icon sm rose" src="/icons/trash.svg" alt="" style={{ verticalAlign: "middle", marginRight: 4 }} />
              <span id="detail-delete-label">{deleteArmed ? "再次点击 · 确认彻底删除" : "永久删除这条记录"}</span>
            </button>
            <button className="btn-soft-ghost" type="button" onClick={onClose}>收起小册</button>
          </div>
        </div>
      </aside>

      {/* OVERLAY 2 · L2 发光记忆罐抽屉 (Memory Jar Ledger) */}
      <aside
        id="memory-jar-drawer"
        className={`side-drawer${openOverlay === "jar" ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="jar-drawer-title"
      >
        <div className="drawer-header">
          <div className="drawer-header-left">
            <img style={{ width: 42, height: 48, objectFit: "contain" }} className="die-cut-sm" src="/art/jar_memory_hero.webp" alt="" />
            <div>
              <h2 id="jar-drawer-title" className="drawer-title">L2 发光记忆罐</h2>
              <p className="drawer-sub">每一条记忆均由你可见、可暂停、可真删</p>
            </div>
          </div>
          <button className="icon-close-btn" type="button" aria-label="关闭记忆罐" onClick={onClose}>
            <img className="ui-icon sm" src="/icons/close.svg" alt="" />
          </button>
        </div>

        <div className="drawer-body">
          <div className="jar-drawer-hero">
            <img className="die-cut-sm" src="/art/jar_memory_hero.webp" alt="发光记忆罐" />
            <p className="jar-rule-note">
              这里只存放你亲手确认的 <strong>Keep</strong> 与相处偏好。你在 <strong>Release · 放下</strong> 卡片里写下的内容绝不会悄悄写入。
            </p>
          </div>

          <div id="memory-jar-groups">
            {MEMORY_GROUPS.map((grp) => {
              const items = memories.filter((m) => m.group === grp);
              return (
                <div key={grp} style={{ marginBottom: 14 }}>
                  <h3 className="memory-group-title">
                    <span>{grp}</span>
                    <span className="tabular-nums">{items.length} 条</span>
                  </h3>
                  <div className="memory-list">
                    {items.length === 0 ? (
                      <p className="jar-rule-note">这一格目前空着，等你亲手封缄新的 Keep 卡片。</p>
                    ) : (
                      items.map((item) => (
                        <div key={item.id} className={`memory-slip${item.paused ? " paused" : ""}`}>
                          <p className="memory-slip-text">{item.text}</p>
                          <div className="memory-slip-foot">
                            <span>{item.source} · {item.date}</span>
                            <span className="memory-slip-actions">
                              <button
                                type="button"
                                className="mini-action-btn"
                                onClick={() => onToggleMemoryPause(item.id)}
                              >
                                {item.paused ? "恢复生效" : "暂停使用"}
                              </button>
                              <button
                                type="button"
                                className="mini-action-btn danger"
                                onClick={() => onDeleteMemory(item.id)}
                              >
                                彻底删除
                              </button>
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* OVERLAY 3 · 《翎语星登岛护照》弹窗 (Gold 9-Slice Passport + Real Account Login/Register) */}
      <div
        id="passport-modal"
        className={`center-modal${openOverlay === "passport" ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="passport-modal-title"
      >
        <div className="passport-card frame-gold-9slice paper-grain">
          <div className="passport-top">
            <div className="passport-brand-row">
              <img className="passport-logo" src="/logo.png" alt="翎语星徽" />
              <div>
                <h2 id="passport-modal-title" className="passport-title">翎语星登岛护照</h2>
                <p className="passport-sub">Rainbow Multi-Planet Boarding Passport</p>
              </div>
            </div>
            <button className="icon-close-btn" type="button" aria-label="关闭护照" onClick={onClose}>
              <img className="ui-icon sm" src="/icons/close.svg" alt="" />
            </button>
          </div>

          {accountLiveEnabled ? (
            accountStatus === "unavailable" ? (
              <div style={{ margin: "14px 0" }}>
                <p className="passport-error-banner" role="alert">
                  账号服务暂不可连接，当前处于本地演示模式；可以重试连接，或继续离线体验完整手账。
                </p>
                <button className="btn-paper-secondary" type="button" onClick={onRefreshAccount}>
                  重新连接账号服务
                </button>
              </div>
            ) : accountSession.user ? (
              <div className="passport-signed-box">
                <div className="passport-signed-user">
                  <strong>已登岛旅人：{accountSession.user.username}</strong>
                  <span className="rubber-stamp ink-mint">云端账号已隔离</span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
                  主动封缄的 Keep 经历卡会关联到这个账号。聊天不会自动写入长期记忆，每次向 AI 发送内容均需你亲自确认。
                </p>
                <button
                  className="btn-paper-secondary"
                  type="button"
                  disabled={authPending}
                  onClick={() => void handleLogout()}
                >
                  {authPending ? "正在退出…" : "退出当前账号"}
                </button>
              </div>
            ) : (
              <>
                <div className="passport-mode-strip" role="group" aria-label="账号操作模式">
                  <button
                    type="button"
                    className={`passport-mode-btn${authMode === "login" ? " active" : ""}`}
                    disabled={authPending}
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                      setPassword("");
                    }}
                  >
                    登录已有护照
                  </button>
                  <button
                    type="button"
                    className={`passport-mode-btn${authMode === "register" ? " active" : ""}`}
                    disabled={authPending}
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError("");
                      setPassword("");
                    }}
                  >
                    创建新登岛护照
                  </button>
                </div>

                <form className="passport-auth-form" onSubmit={(e) => void handleAuthSubmit(e)}>
                  <label className="field-label">
                    <span>用户名</span>
                    <input
                      className="paper-input"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      minLength={3}
                      maxLength={32}
                      pattern="[A-Za-z0-9_\-]{3,32}"
                      disabled={authPending || accountStatus === "loading"}
                      placeholder="3–32 位字母、数字、下划线或连字符"
                    />
                  </label>
                  <label className="field-label">
                    <span>密码</span>
                    <input
                      className="paper-input"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={authMode === "login" ? "current-password" : "new-password"}
                      required
                      minLength={10}
                      maxLength={128}
                      disabled={authPending || accountStatus === "loading"}
                      placeholder="10–128 个字符，请妥善保管"
                    />
                  </label>

                  {authMode === "register" && (
                    <label className="passport-consent-row">
                      <input
                        type="checkbox"
                        checked={authConsent}
                        onChange={(e) => setAuthConsent(e.target.checked)}
                        disabled={authPending}
                        required
                      />
                      <span>我同意保存账号信息，主动封缄的经历卡会关联到此账号；向 AI 发送文字需每次确认。</span>
                    </label>
                  )}

                  {authError && <p className="passport-error-banner" role="alert">{authError}</p>}

                  <button
                    className="btn-planet-primary"
                    type="submit"
                    disabled={authPending || accountStatus === "loading" || (authMode === "register" && !authConsent)}
                  >
                    {authPending ? "正在连接星海空间…" : authMode === "login" ? "登录进入我的星海" : "签发并进入我的星海"}
                  </button>
                </form>
              </>
            )
          ) : (
            <div className="passport-form-grid">
              <label className="field-label">
                <span>旅人称呼</span>
                <input
                  id="passport-nickname"
                  className="paper-input"
                  type="text"
                  value={nickDraft}
                  onChange={(e) => setNickDraft(e.target.value)}
                />
              </label>
              <label className="field-label">
                <span>常驻守护星球</span>
                <input id="passport-home-planet" className="paper-input" type="text" value={passportPlanetText} readOnly />
              </label>
            </div>
          )}

          <div className="passport-promise">
            <strong>手账隐私与边界约定：</strong>所有对话线索、心象画布、身心体感与「后来呢？」补记默认仅保存在你的本机手账里。Release 轻放卡绝不写入长期记忆；你可以在任何时候一键停用或彻底删除任意记录。
          </div>

          <div className="passport-actions">
            <button id="passport-to-bridge" className="btn-paper-secondary" type="button" onClick={() => onOpenOverlay("bridge")}>
              查看现实支持桥梁
            </button>
            {!accountLiveEnabled && (
              <button
                id="passport-save-btn"
                className="btn-planet-primary"
                type="button"
                onClick={() => {
                  const clean = nickDraft.trim() || "旅人";
                  onSavePassportNickname(clean);
                  onClose();
                  onShowToast(`登岛护照已为「${clean}」重新盖章`);
                }}
              >
                盖章保存护照信息
              </button>
            )}
          </div>
        </div>
      </div>

      {/* OVERLAY 4 · 回到现实世界的温暖坐标 (Reality Support Bridge Modal) */}
      <div
        id="bridge-modal"
        className={`center-modal${openOverlay === "bridge" ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bridge-modal-title"
      >
        <div className="bridge-modal-card paper-grain">
          <div className="bridge-hero-banner">
            <img className="bridge-hero-img" src="/art/story_reality_bridge.webp" alt="手账门外温暖的真实世界街景" />
            <div className="bridge-hero-scrim">
              <h2 id="bridge-modal-title" className="bridge-hero-title">回到现实世界的温暖坐标</h2>
              <p className="bridge-hero-sub">随时无门槛可达——不用先完成画布或卡片，想联系真实世界时，这扇门一直开着。</p>
            </div>
            <button className="icon-close-btn bridge-close-float" type="button" aria-label="关闭现实支持桥梁" onClick={onClose}>
              <img className="ui-icon sm" src="/icons/close.svg" alt="" />
            </button>
          </div>

          <div className="bridge-body">
            <div>
              <h3 className="bridge-section-title">现实里信得过的人（仅存本机）</h3>
              <div className="bridge-contact-row">
                <label className="field-label">
                  <span>称呼</span>
                  <input
                    id="bridge-contact-name"
                    className="paper-input"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="例如：小满（发小）"
                  />
                </label>
                <label className="field-label">
                  <span>相处备注</span>
                  <input
                    id="bridge-contact-note"
                    className="paper-input"
                    type="text"
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="例如：随时可以一起散步"
                  />
                </label>
                <button id="bridge-add-contact" className="btn-planet-primary" type="button" onClick={handleAddContact}>
                  放进通讯贴纸
                </button>
              </div>
              <div id="bridge-saved-contacts" className="bridge-saved-contacts">
                {bridgeContacts.map((c, idx) => (
                  <span key={`${c.name}-${idx}`} className="bridge-contact-tag">
                    {c.name}{c.note ? ` · ${c.note}` : ""}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="bridge-section-title">低心理负担的破冰消息模版（点选切换并一键复制）</h3>
              <div id="bridge-templates-list" className="bridge-templates-list">
                {REALITY_BRIDGE.templates.map((tpl, idx) => {
                  const isActive = idx === bridgeTemplateIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`bridge-template-btn${isActive ? " active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => onPickBridgeTemplate(idx, tpl)}
                    >
                      <span>「{tpl}」</span>
                      <span className="bridge-copy-pill">{isActive ? "已选中 · 已复制" : "选用并复制"}</span>
                    </button>
                  );
                })}
              </div>
              <div id="bridge-template-preview" className="bridge-template-preview" aria-live="polite">
                <span id="bridge-template-preview-text">当前已选：「{curBridgeTpl}」</span>
              </div>
            </div>

            <div>
              <h3 className="bridge-section-title">官方公益支持热线书签</h3>
              <div id="bridge-hotline-grid" className="hotline-grid">
                {REALITY_BRIDGE.hotlines.map((h) => (
                  <div key={h.number} className="hotline-bookmark">
                    <span className="hotline-num">{h.number}</span>
                    <span className="hotline-name">{h.name}</span>
                    <span className="hotline-note">{h.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bridge-boundary-box">
              <strong>温和边界声明：</strong>拾光、橘盐、浪仔和绒耳是陪你梳理思绪、练习多视角表达的绘本旅伴，不是医生或心理治疗师，也永远替代不了现实里真实的拥抱、朋友的陪伴与专业医疗心理支持。
              {supportNotice ? ` ${supportNotice.message}（不会自动联系他人。）` : " 如果你此刻承受着难以独自消化的痛苦，请放心向身边信任的人或上方公益热线求助。"}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
