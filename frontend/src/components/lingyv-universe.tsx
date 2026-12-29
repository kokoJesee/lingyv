"use client";

import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AccountClient, AccountSession } from "@/lib/account-client";
import {
  createCompanionSession,
  getCompanionSession,
  sendCompanionMessage,
  type CompanionId,
  type CompanionReply,
} from "@/lib/companion-client";
import type { ProductCard } from "@/lib/product-client";
import {
  BADGES,
  BODY_SIGNALS_WEEK,
  CHARACTER_STORIES,
  COMPANION_REPLIES,
  CORE_PLANET_ORDER,
  EXTRA_COMPANIONS,
  INITIAL_ARCHIVES,
  INITIAL_CHAT_BY_PLANET,
  INITIAL_CLUES,
  INITIAL_MEMORIES,
  LANDMARK_BY_PLANET,
  PLANETS,
  REALITY_BRIDGE,
  SECONDARY_ANCHORS,
  WEATHER_LABELS,
  type ArchiveEntry,
  type BodySignalDay,
  type ChatMessageItem,
  type ClueItem,
  type CorePlanetId,
  type DialogueCompKey,
  type FollowupStatus,
  type KrnKey,
  type LensId,
  type MemoryItem,
  type PlanetThemeId,
  type RashomonId,
  type ScreenId,
  type SignalMetricKey,
  type StoryMode,
  type TrustedContact,
  type WeatherMode,
} from "@/lib/universe-data";
import type { UnderstandingView } from "@/lib/support-types";
import { useSupportJourney } from "./use-support-journey";
import { WeatherParticles } from "./weather-particles";
import { UniverseHome } from "./universe-home";
import { PlanetTheater } from "./planet-theater";
import { CompanionDialogue, getDialogueMeta } from "./companion-dialogue";
import { MindCanvas, type CanvasEditedState, type CanvasFieldsState } from "./mind-canvas";
import { KrnCards, type KrnTextsState } from "./krn-cards";
import { BodySignals } from "./body-signals";
import { GrowthArchive } from "./growth-archive";
import { UniverseOverlays, type OverlayKind } from "./universe-overlays";
import { CaseForgeLab } from "./caseforge-lab";

export interface LingyvUniverseProps {
  productEnabled: boolean;
  accountStatus: "loading" | "available" | "unavailable" | "disabled";
  accountSession: AccountSession;
  accountApi?: AccountClient;
  onAccountSessionChange: (next: AccountSession) => void;
  onRefreshAccount: () => void;
}

const VALID_SCREENS: readonly ScreenId[] = [
  "home",
  "theater",
  "dialogue",
  "canvas",
  "krn",
  "signals",
  "archive",
  "caseforge",
];

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function readHashScreen(): ScreenId {
  if (typeof window === "undefined") return "home";
  const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
  if (raw === "universe" || raw === "") return "home";
  if (raw === "agent") return "dialogue";
  return VALID_SCREENS.includes(raw as ScreenId) ? (raw as ScreenId) : "home";
}

function cloneInitialArchives(): Record<string, ArchiveEntry[]> {
  const out: Record<string, ArchiveEntry[]> = {};
  for (const [k, list] of Object.entries(INITIAL_ARCHIVES)) {
    out[k] = list.map((item) => ({ ...item }));
  }
  return out;
}

function cloneInitialChats(): Record<string, ChatMessageItem[]> {
  const out: Record<string, ChatMessageItem[]> = {};
  for (const [k, list] of Object.entries(INITIAL_CHAT_BY_PLANET)) {
    out[k] = list.map((item) => ({ ...item }));
  }
  return out;
}

function mapServerCardToArchive(card: ProductCard, idx: number, existingEntries: ArchiveEntry[]): ArchiveEntry {
  const pid = CORE_PLANET_ORDER[idx % CORE_PLANET_ORDER.length];
  const created = card.created_at ? new Date(card.created_at) : new Date();
  const safeDate = Number.isFinite(created.getTime()) ? created : new Date();
  const month = `${safeDate.getFullYear()}-${String(safeDate.getMonth() + 1).padStart(2, "0")}`;
  const dateStr = `${String(safeDate.getMonth() + 1).padStart(2, "0")}/${String(safeDate.getDate()).padStart(2, "0")}`;
  const anchors = SECONDARY_ANCHORS[pid];
  const fallbackAnchor = anchors[idx % anchors.length];
  const clearPt =
    anchors.find((pt) => existingEntries.every((e) => Math.hypot(e.x - pt.x, e.y - pt.y) >= 14)) ?? fallbackAnchor;

  return {
    id: `card-${card.card_id}`,
    persistedCardId: card.card_id,
    date: dateStr,
    month,
    planet: pid,
    title: card.fields.facts.trim().slice(0, 18) || "账号封缄经历卡",
    landmarkImg: LANDMARK_BY_PLANET[pid],
    x: clearPt.x,
    y: clearPt.y,
    storySource: `${PLANETS[pid].name} · 账号云端经历卡`,
    keep: card.keep_text || card.fields.facts || "已确认留下的理解。",
    release: "已轻放（严格未写入长期记忆）。",
    next: card.next_step || "按自己的节奏轻盈尝试。",
    followupStatus: "resting",
    followup: "",
  };
}

declare global {
  interface Window {
    __lingyvV2?: Record<string, unknown>;
  }
}

export function LingyvUniverse({
  productEnabled,
  accountStatus,
  accountSession,
  accountApi,
  onAccountSessionChange,
  onRefreshAccount,
}: LingyvUniverseProps) {
  const [demoMode, setDemoMode] = useState(!productEnabled);
  const liveEnabled = productEnabled && accountStatus === "available" && !demoMode;
  const authenticated = Boolean(accountSession.user && accountSession.csrf_token);
  const journey = useSupportJourney(liveEnabled && authenticated, accountSession);
  const backendReady = liveEnabled && authenticated && journey.health?.runtime.psychology_enabled === true;

  // Navigation & Theme
  const [screen, setScreen] = useState<ScreenId>("home");
  const [planet, setPlanetTheme] = useState<PlanetThemeId>("rainbow");
  const [activePlanetId, setActivePlanetId] = useState<CorePlanetId>("amber");
  const [weather, setWeather] = useState<WeatherMode>("rainbow");

  // Chrome & Overlays
  const [dirOpen, setDirOpen] = useState(false);
  const [openOverlay, setOpenOverlay] = useState<OverlayKind>(null);
  const [toastMsg, setToastMsg] = useState("已轻柔收进今天的手账");
  const [toastShow, setToastShow] = useState(false);
  const [jarPulse, setJarPulse] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const dirPopoverRef = useRef<HTMLElement>(null);
  const dirBtnRef = useRef<HTMLButtonElement>(null);
  const jarBtnRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Screen 2: Theater
  const [storyMode, setStoryMode] = useState<StoryMode>("character");
  const [storyBeats, setStoryBeats] = useState<Record<CorePlanetId, string>>({
    peach: "start",
    amber: "start",
    mint: "start",
    lavender: "start",
  });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() =>
    BADGES.filter((b) => b.defaultUnlocked).map((b) => b.id),
  );
  const [rashomonId, setRashomonId] = useState<RashomonId>("market");
  const [rashomonPicked, setRashomonPicked] = useState<CorePlanetId[]>(["peach", "amber"]);

  // Screen 3: Dialogue
  const [dialogueComp, setDialogueComp] = useState<DialogueCompKey>("peach");
  const [customCompName, setCustomCompName] = useState("");
  const [activeMood, setActiveMood] = useState("calm");
  const [chats, setChats] = useState<Record<string, ChatMessageItem[]>>(cloneInitialChats);
  const [clues, setClues] = useState<ClueItem[]>(() => INITIAL_CLUES.map((c) => ({ ...c })));
  const [companionSessionId, setCompanionSessionId] = useState<string | null>(null);
  const [companionPending, setCompanionPending] = useState(false);
  const [companionError, setCompanionError] = useState("");
  const [companionMemoryRefs, setCompanionMemoryRefs] = useState<CompanionReply["memory_refs"]>([]);
  const [modelConsent, setModelConsent] = useState(false);
  const [useMemories, setUseMemories] = useState(false);
  const chatAbortRef = useRef<AbortController | null>(null);

  // Screen 4: Mind Canvas & Perspective Lab
  const [canvasFields, setCanvasFields] = useState<CanvasFieldsState>({
    fact: "今天小组汇报连改了三版，我在讨论尾声提了修改建议，现场随后安静了几秒钟。",
    interp: "我当时第一反应是大家觉得我太急躁、打乱了原本进度，回宿舍路上一直在脑内重播。",
    emo: "有点委屈、紧绷，肩膀一直端着，连晚饭都没什么胃口。",
    need: "希望认真准备的意见能得到一句明确回应，也希望今晚先允许自己喘一口气。",
    blank: "",
  });
  const [canvasEdited, setCanvasEdited] = useState<CanvasEditedState>({
    fact: false,
    interp: false,
    emo: false,
    need: false,
    blank: false,
  });
  const [labMode, setLabMode] = useState<"friend" | "lens">("friend");
  const [labKey, setLabKey] = useState<string>("amber");
  const [confirmedUnderstanding, setConfirmedUnderstanding] = useState<UnderstandingView | null>(null);
  const [confirmingCanvas, setConfirmingCanvas] = useState(false);

  // Screen 5: K/R/N
  const [activeKrn, setActiveKrn] = useState<KrnKey>("keep");
  const [krnPeekPlanet, setKrnPeekPlanet] = useState<CorePlanetId>("amber");
  const [selectedMicroAction, setSelectedMicroAction] = useState<string | null>(null);
  const [krnTexts, setKrnTexts] = useState<KrnTextsState>({
    keep: "把『现场安静了几秒』和『别人嫌我突兀』成功拆成两件事；自己连改三版的认真本来就算数。",
    release: "把脑内重播的那十秒冷场和多余愧疚留在今晚，不强迫原谅也不带去明天。",
    next: "今晚先不做复盘，洗个热水澡安心睡一觉；明天给信任的人发张天空照。",
  });
  const [rememberForFuture, setRememberForFuture] = useState(true);
  const [sealingKrn, setSealingKrn] = useState(false);

  // Screen 6: Body Signals
  const [signalMetric, setSignalMetric] = useState<SignalMetricKey>("sleep");
  const [selectedDayIdx, setSelectedDayIdx] = useState(5);
  const [weekData, setWeekData] = useState<BodySignalDay[]>(() => BODY_SIGNALS_WEEK.map((d) => ({ ...d })));
  const [privacyLocalOnly, setPrivacyLocalOnly] = useState(true);
  const [privacyPaused, setPrivacyPaused] = useState(false);

  // Screen 7: Archive 2.5D
  const [archiveMonth, setArchiveMonth] = useState("2026-11");
  const [archiveTilt, setArchiveTilt] = useState<"25d" | "flat">("25d");
  const [archivePlanetFilter, setArchivePlanetFilter] = useState<"all" | CorePlanetId>("all");
  const [localArchives, setLocalArchives] = useState<Record<string, ArchiveEntry[]>>(cloneInitialArchives);
  const [detailEntryId, setDetailEntryId] = useState<string | null>(null);

  // Overlays: L2 Memory Jar, Passport & Bridge
  const [localMemories, setLocalMemories] = useState<MemoryItem[]>(() => INITIAL_MEMORIES.map((m) => ({ ...m })));
  const [passportNickname, setPassportNickname] = useState("林屿");
  const [bridgeContacts, setBridgeContacts] = useState<TrustedContact[]>(() =>
    REALITY_BRIDGE.defaultContacts.map((c) => ({ ...c })),
  );
  const [bridgeTemplateIdx, setBridgeTemplateIdx] = useState(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastShow(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastShow(false), 2600);
  }, []);

  // Merge server ProductCards cleanly into Archives & Memory Jar when authenticated
  const mergedArchives = useMemo(() => {
    const out: Record<string, ArchiveEntry[]> = {};
    for (const [m, arr] of Object.entries(localArchives)) {
      out[m] = [...arr];
    }
    if (liveEnabled && authenticated && journey.cards.length > 0) {
      journey.cards.forEach((card, idx) => {
        const created = card.created_at ? new Date(card.created_at) : new Date();
        const safeDate = Number.isFinite(created.getTime()) ? created : new Date();
        const monthKey = `${safeDate.getFullYear()}-${String(safeDate.getMonth() + 1).padStart(2, "0")}`;
        if (!out[monthKey]) out[monthKey] = [];
        const entry = mapServerCardToArchive(card, idx, out[monthKey]);
        if (!out[monthKey].some((e) => e.persistedCardId === card.card_id)) {
          out[monthKey].push(entry);
        }
      });
    }
    return out;
  }, [localArchives, liveEnabled, authenticated, journey.cards]);

  const archiveMonths = useMemo(() => Object.keys(mergedArchives).sort((a, b) => b.localeCompare(a)), [mergedArchives]);

  const mergedMemories = useMemo<MemoryItem[]>(() => {
    if (liveEnabled && authenticated && journey.cards.length > 0) {
      const serverItems: MemoryItem[] = journey.cards.map((card) => {
        const d = card.created_at ? new Date(card.created_at) : new Date();
        const dateStr = Number.isFinite(d.getTime())
          ? `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`
          : "云端";
        return {
          id: `card-mem-${card.card_id}`,
          persistedCardId: card.card_id,
          group: "进行中的事",
          text: card.keep_text || card.fields.facts || "账号已确认经历卡",
          source: "账号云端 · Keep 经历卡",
          date: dateStr,
          paused: !card.remember_for_future,
        };
      });
      return [...serverItems, ...localMemories];
    }
    return localMemories;
  }, [liveEnabled, authenticated, journey.cards, localMemories]);

  const activeMemoryCount = useMemo(() => mergedMemories.filter((m) => !m.paused).length, [mergedMemories]);

  // Sync HTML data attributes for planet & weather themes
  useEffect(() => {
    document.documentElement.dataset.planet = planet;
    document.documentElement.dataset.weather = weather;
  }, [planet, weather]);

  // Sync initial URL hash & hashchange navigation
  useEffect(() => {
    const syncFromHash = () => setScreen(readHashScreen());
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      chatAbortRef.current?.abort();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Close directory popover on outside click + Escape key handler
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (
        dirOpen &&
        dirPopoverRef.current &&
        !dirPopoverRef.current.contains(e.target as Node) &&
        dirBtnRef.current &&
        !dirBtnRef.current.contains(e.target as Node)
      ) {
        setDirOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDirOpen(false);
        setOpenOverlay(null);
      }
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dirOpen]);

  // Subtle GSAP screen reveal (keeps opacity: 1 from frame 0 for crisp contrast)
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = stageRef.current?.querySelector<HTMLElement>(".screen.active");
    if (el) {
      gsap.fromTo(el, { y: 8 }, { y: 0, duration: 0.32, ease: "power3.out", clearProps: "transform" });
    }
  }, [screen]);

  // Resolve backend CompanionId for current dialogue companion
  const activeBackendCompanionId: CompanionId = useMemo(() => {
    if (dialogueComp === "weilan" || dialogueComp === "qiyu") return dialogueComp;
    if (dialogueComp === "custom") return PLANETS[activePlanetId].companionId;
    return PLANETS[dialogueComp as CorePlanetId]?.companionId ?? "shiguang";
  }, [dialogueComp, activePlanetId]);

  // Restore persisted live companion session when switching companions in authenticated mode
  useEffect(() => {
    if (!liveEnabled || !authenticated || !accountSession.csrf_token || !accountSession.user?.id) {
      setCompanionSessionId(null);
      return;
    }
    const storageKey = `lingyv-companion-session:${accountSession.user.id}:${activeBackendCompanionId}`;
    const storedId = window.localStorage.getItem(storageKey);
    if (!storedId) {
      setCompanionSessionId(null);
      return;
    }
    const controller = new AbortController();
    void getCompanionSession(storedId, accountSession.csrf_token, controller.signal)
      .then((sess) => {
        if (sess.status !== "ACTIVE") {
          window.localStorage.removeItem(storageKey);
          setCompanionSessionId(null);
          return;
        }
        setCompanionSessionId(sess.session_id);
        if (sess.messages.length > 0) {
          setChats((prev) => ({
            ...prev,
            [dialogueComp]: sess.messages.map((m) => ({
              who: m.role === "user" ? "user" : "companion",
              time: nowTime(),
              text: m.content,
            })),
          }));
        }
      })
      .catch(() => {
        window.localStorage.removeItem(storageKey);
        setCompanionSessionId(null);
      });
    return () => controller.abort();
  }, [liveEnabled, authenticated, accountSession.csrf_token, accountSession.user?.id, activeBackendCompanionId, dialogueComp]);

  const go = useCallback(
    (next: ScreenId) => {
      if (!VALID_SCREENS.includes(next)) return;
      setDirOpen(false);
      setScreen(next);
      if (typeof window !== "undefined") {
        const nextHash = next === "home" ? "#home" : `#${next}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, "", nextHash);
        }
      }
      if (next === "home") {
        setPlanetTheme("rainbow");
      } else if (next === "theater") {
        setPlanetTheme((cur) => (storyMode === "rashomon" ? "rainbow" : cur === "rainbow" ? activePlanetId : cur));
      } else if (next === "dialogue") {
        setPlanetTheme((cur) => (cur === "rainbow" ? activePlanetId : cur));
      }
    },
    [storyMode, activePlanetId],
  );

  const unlockBadge = useCallback(
    (badgeId: string) => {
      setUnlockedBadges((prev) => {
        if (prev.includes(badgeId)) return prev;
        const b = BADGES.find((item) => item.id === badgeId);
        if (b) showToast(`已解锁故事纪念徽章：「${b.name}」`);
        return [...prev, badgeId];
      });
    },
    [showToast],
  );

  const handleChooseStoryOption = useCallback(
    (idx: number) => {
      const pid = activePlanetId;
      const story = CHARACTER_STORIES[pid];
      const curBeatKey = storyBeats[pid] || "start";
      const curBeat = story.beats[curBeatKey];
      const chosen = curBeat?.choices?.[idx];
      if (!chosen) return;
      const nextBeat = story.beats[chosen.next];
      setStoryBeats((prev) => ({ ...prev, [pid]: chosen.next }));
      if (nextBeat?.isEnding) {
        unlockBadge(story.badgeId);
      }
      if (nextBeat) {
        const clueText = `${PLANETS[pid].companionName}的故事启发：${chosen.tone}——${nextBeat.sceneTag}`;
        setClues((prev) => (prev.some((c) => c.text === clueText) ? prev : [{ src: "故事灵感", text: clueText }, ...prev].slice(0, 4)));
      }
    },
    [activePlanetId, storyBeats, unlockBadge],
  );

  const handlePickRashomonVoice = useCallback(
    (pid: CorePlanetId) => {
      setRashomonPicked((prev) => {
        let next: CorePlanetId[];
        if (prev.includes(pid)) {
          next = prev.length > 1 ? prev.filter((x) => x !== pid) : prev;
        } else {
          next = prev.length >= 2 ? [prev[1], pid] : [...prev, pid];
        }
        if (next.length === 2) unlockBadge("badge_prism_four");
        return next;
      });
    },
    [unlockBadge],
  );

  const getThreadForComp = useCallback(
    (key: DialogueCompKey): ChatMessageItem[] => {
      if (chats[key]) return chats[key];
      const meta = getDialogueMeta(key, activePlanetId, customCompName);
      const greet =
        key === "weilan" || key === "qiyu"
          ? EXTRA_COMPANIONS[key].greeting
          : key === "custom"
            ? `你好呀，我是刚受邀登岛的「${customCompName || "新朋友"}」。今天想聊点什么，或者只想安静坐会儿？`
            : PLANETS[meta.planetId].greeting;
      return [{ who: "companion", time: nowTime(), text: greet }];
    },
    [chats, activePlanetId, customCompName],
  );

  const activeMessages = useMemo(() => getThreadForComp(dialogueComp), [getThreadForComp, dialogueComp]);

  async function handleSendDialogueMessage(val: string) {
    setCompanionError("");
    const currentList = getThreadForComp(dialogueComp);
    const userTurn: ChatMessageItem = { who: "user", time: nowTime(), text: val };
    setClues((prev) => [{ src: "对话摘录", text: val }, ...prev].slice(0, 4));

    if (liveEnabled && authenticated && accountSession.csrf_token && accountSession.user?.id) {
      chatAbortRef.current?.abort();
      const controller = new AbortController();
      chatAbortRef.current = controller;
      setCompanionPending(true);
      setModelConsent(false);
      setChats((prev) => ({ ...prev, [dialogueComp]: [...currentList, userTurn] }));
      try {
        let sid = companionSessionId;
        if (!sid) {
          const created = await createCompanionSession(accountSession.csrf_token, controller.signal);
          if (chatAbortRef.current !== controller) return;
          sid = created.session_id;
          setCompanionSessionId(sid);
          window.localStorage.setItem(`lingyv-companion-session:${accountSession.user.id}:${activeBackendCompanionId}`, sid);
        }
        const reply = await sendCompanionMessage({
          sessionId: sid,
          csrfToken: accountSession.csrf_token,
          companionId: activeBackendCompanionId,
          content: val,
          requestId: crypto.randomUUID(),
          useMemories,
          signal: controller.signal,
        });
        if (chatAbortRef.current !== controller) return;
        setCompanionMemoryRefs(reply.memory_refs);
        setChats((prev) => ({
          ...prev,
          [dialogueComp]: [...(prev[dialogueComp] ?? [...currentList, userTurn]), { who: "companion", time: nowTime(), text: reply.reply }],
        }));
      } catch (issue) {
        if (!controller.signal.aborted && chatAbortRef.current === controller) {
          setCompanionError(issue instanceof Error ? issue.message : "旅伴暂时没有回应，请稍后重试或切到本地演示。");
        }
      } finally {
        if (chatAbortRef.current === controller) {
          chatAbortRef.current = null;
          setCompanionPending(false);
        }
      }
      return;
    }

    // Local authored companion reply
    const meta = getDialogueMeta(dialogueComp, activePlanetId, customCompName);
    const bank = COMPANION_REPLIES[meta.planetId] ?? COMPANION_REPLIES.peach;
    const replyText = bank[(currentList.length + 1) % bank.length];
    setChats((prev) => ({
      ...prev,
      [dialogueComp]: [...currentList, userTurn, { who: "companion", time: nowTime(), text: replyText }],
    }));
  }

  async function handleConfirmCanvasAndGoKrn() {
    if (backendReady) {
      setConfirmingCanvas(true);
      try {
        const sid = journey.state?.session.status === "ACTIVE" ? journey.state.session.session_id : await journey.ensureSession();
        if (sid) {
          const summary = [
            `事实 · ${canvasFields.fact.trim().slice(0, 200)}`,
            `解释 · ${canvasFields.interp.trim().slice(0, 200)}`,
            `情绪 · ${canvasFields.emo.trim().slice(0, 200)}`,
            `需要 · ${canvasFields.need.trim().slice(0, 200)}`,
          ].join("\n");
          const confirmed = await journey.commitUnderstanding(summary, confirmedUnderstanding ?? undefined, {
            facts: canvasFields.fact.trim(),
            interpretation: canvasFields.interp.trim(),
            emotions: canvasFields.emo.trim(),
            needs: canvasFields.need.trim(),
          });
          if (confirmed) setConfirmedUnderstanding(confirmed);
        }
      } catch {
        // Still allow moving into K/R/N locally even if backend session wasn't ready
      } finally {
        setConfirmingCanvas(false);
      }
    }
    go("krn");
  }

  function launchOrigamiStarToJar(sealEl: HTMLButtonElement | null) {
    const jarEl = jarBtnRef.current;
    if (!sealEl || !jarEl) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const from = sealEl.getBoundingClientRect();
    const to = jarEl.getBoundingClientRect();
    const star = document.createElement("img");
    star.src = "/stationery/star-pin.svg";
    star.alt = "";
    star.className = "flying-origami-star";
    star.style.left = `${from.left + from.width / 2}px`;
    star.style.top = `${from.top + from.height / 2}px`;
    document.body.appendChild(star);

    gsap.to(star, {
      left: to.left + to.width / 2,
      top: to.top + to.height / 2,
      rotation: 360,
      scale: 0.45,
      duration: 0.72,
      ease: "power3.inOut",
      onComplete: () => {
        star.remove();
        setJarPulse(true);
        window.setTimeout(() => setJarPulse(false), 520);
      },
    });
  }

  const handleSealKrn = useCallback(
    async (sealEl: HTMLButtonElement | null) => {
      const keepText = krnTexts.keep.trim();
      const nextText = krnTexts.next.trim();
      const pid = activePlanetId || "peach";
      const pl = PLANETS[pid] || PLANETS.peach;

      setSealingKrn(true);
      try {
        // Persist real server ProductCard if authenticated + confirmed understanding exists
        // STRICT ETHICS: release_text is ALWAYS "" (Release NEVER enters server card or L2 memory!)
        if (backendReady && confirmedUnderstanding && journey.state?.session.session_id && (keepText || nextText)) {
          await journey.saveCard({
            operation_id: crypto.randomUUID(),
            session_id: journey.state.session.session_id,
            understanding_id: confirmedUnderstanding.understanding.understanding_id,
            expected_revision: confirmedUnderstanding.understanding.revision,
            choice: activeKrn === "release" ? "keep" : activeKrn,
            keep_text: keepText || "今天把心绪轻轻安放进了手账。",
            release_text: "",
            next_step: nextText,
            remember_for_future: rememberForFuture,
          });
        } else {
          // STRICT ETHICS: Release NEVER writes to L2 Memory Jar! Only Keep writes.
          if (keepText) {
            setLocalMemories((prev) => [
              {
                id: `mem-${Date.now()}`,
                group: "进行中的事",
                text: keepText,
                source: `${pl.name} · Keep 火漆封缄`,
                date: "11/19",
                paused: false,
              },
              ...prev,
            ]);
          }

          setLocalArchives((prev) => {
            const nov = [...(prev["2026-11"] ?? [])];
            const sameCount = nov.filter((e) => e.planet === pid).length;
            const candidates = SECONDARY_ANCHORS[pid];
            let chosenPos = candidates[Math.max(0, sameCount - 1) % candidates.length];
            const isClear = (pt: { x: number; y: number }) => nov.every((e) => Math.hypot(e.x - pt.x, e.y - pt.y) >= 16);
            if (!isClear(chosenPos)) {
              const fallback = candidates.find(isClear);
              if (fallback) {
                chosenPos = fallback;
              } else {
                const dx = sameCount % 2 ? 9 : -9;
                const dy = sameCount % 2 ? 18 : -16;
                chosenPos = {
                  x: Math.min(86, Math.max(14, pl.archiveZone.x + dx)),
                  y: Math.min(76, Math.max(24, pl.archiveZone.y + dy)),
                };
              }
            }
            nov.push({
              id: `arc-seal-${Date.now()}`,
              date: "11/19",
              month: "2026-11",
              planet: pid,
              title: `${pl.name}的今日火漆手账`,
              landmarkImg: LANDMARK_BY_PLANET[pid],
              x: chosenPos.x,
              y: chosenPos.y,
              storySource: `${pl.name} · K/R/N 今日封缄`,
              keep: keepText || "今天把心绪轻轻安放进了手账。",
              release: "已轻放（严格未写入长期记忆）。",
              next: nextText || "今晚先安稳休息，明天再决定下一步。",
              followupStatus: "resting",
              followup: "",
            });
            return { ...prev, "2026-11": nov };
          });
        }

        launchOrigamiStarToJar(sealEl);
        showToast("火漆已落印！Keep 已入记忆罐与星海，Release 轻放不留痕");
      } finally {
        setSealingKrn(false);
      }
    },
    [krnTexts, activePlanetId, backendReady, confirmedUnderstanding, journey, activeKrn, rememberForFuture, showToast],
  );

  // Locate active archive detail entry across all months
  const activeDetailEntry = useMemo(() => {
    if (!detailEntryId) return (mergedArchives[archiveMonth] ?? [])[0] ?? null;
    for (const arr of Object.values(mergedArchives)) {
      const hit = arr.find((e) => e.id === detailEntryId);
      if (hit) return hit;
    }
    return null;
  }, [detailEntryId, mergedArchives, archiveMonth]);

  // Deterministic window.__lingyvV2 QA Bridge (always points to latest state/actions via ref)
  const qaRef = useRef<Record<string, unknown>>({});
  qaRef.current = {
    go,
    setPlanet: (p: PlanetThemeId) => {
      const valid: PlanetThemeId = p === "rainbow" || p in PLANETS ? p : "rainbow";
      setPlanetTheme(valid);
      if (valid !== "rainbow") {
        setActivePlanetId(valid);
        setKrnPeekPlanet(valid);
        if (screen === "dialogue") setDialogueComp(valid);
      }
    },
    setWeather: (w: WeatherMode) => {
      if (w in WEATHER_LABELS) setWeather(w);
    },
    setStoryMode: (mode: StoryMode) => {
      const valid: StoryMode = mode === "rashomon" || mode === "safe" ? mode : "character";
      setStoryMode(valid);
      if (valid === "rashomon") setPlanetTheme("rainbow");
      else if (planet === "rainbow") setPlanetTheme(activePlanetId);
    },
    chooseStoryOption: handleChooseStoryOption,
    pickRashomonVoice: handlePickRashomonVoice,
    openBridge: () => {
      setDirOpen(false);
      setOpenOverlay("bridge");
    },
    openMemoryJar: () => {
      setDirOpen(false);
      setOpenOverlay("jar");
    },
    openArchiveDetail: (entryId?: string) => {
      setDirOpen(false);
      const list = mergedArchives[archiveMonth] ?? [];
      setDetailEntryId(entryId || list[0]?.id || null);
      setOpenOverlay("detail");
    },
    openPassport: () => {
      setDirOpen(false);
      setOpenOverlay("passport");
    },
    closeOverlays: () => setOpenOverlay(null),
    selectKrn: (key: KrnKey) => setActiveKrn(key),
    selectLens: (lid: LensId) => {
      setLabMode("lens");
      setLabKey(lid);
    },
    askFriendPerspective: (fid: CorePlanetId) => {
      setLabMode("friend");
      setLabKey(fid);
    },
    sealKrn: () => void handleSealKrn(document.getElementById("krn-seal-btn") as HTMLButtonElement | null),
    toggleArchiveTilt: (mode?: "25d" | "flat") =>
      setArchiveTilt((cur) => (mode === "25d" || mode === "flat" ? mode : cur === "25d" ? "flat" : "25d")),
    filterArchivePlanet: (p: "all" | CorePlanetId) => setArchivePlanetFilter(p === "all" || p in PLANETS ? p : "all"),
    setArchiveMonth: (m: string) => {
      if (mergedArchives[m]) setArchiveMonth(m);
    },
    getState: () => ({
      screen,
      planet,
      activePlanetId,
      weather,
      storyMode,
      storyBeat: storyBeats[activePlanetId],
      unlockedBadges: [...unlockedBadges],
      rashomonId,
      rashomonPicked: [...rashomonPicked],
      activeKrn,
      signalMetric,
      selectedDay: weekData[selectedDayIdx]?.date,
      archiveMonth,
      archiveTilt,
      archivePlanetFilter,
      archiveCount: (mergedArchives[archiveMonth] ?? []).length,
      memoryCount: activeMemoryCount,
      bridgeTemplateIdx,
      openOverlay,
    }),
  };

  useEffect(() => {
    const proxy = new Proxy(
      {},
      {
        get(_target, prop: string) {
          return qaRef.current[prop];
        },
      },
    );
    window.__lingyvV2 = proxy as Record<string, unknown>;
    return () => {
      if (window.__lingyvV2 === proxy) delete window.__lingyvV2;
    };
  }, []);

  const topPlanetName = planet === "rainbow" ? "彩虹星海" : PLANETS[planet]?.name ?? "彩虹星海";

  return (
    <>
      <a className="skip-link" href="#stage-main">跳到主要内容</a>

      {/* Procedural Cotton-Paper Texture Filter (Layer 1 Substrate) */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
        <defs>
          <filter id="cotton-paper-noise" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
            <feDiffuseLighting in="mono" lightingColor="#FFFDF8" surfaceScale="1.2">
              <feDistantLight azimuth="45" elevation="58" />
            </feDiffuseLighting>
          </filter>
        </defs>
      </svg>

      {/* Living 4-Weather Rainbow Sky Backdrop */}
      <div className="world-backdrop" aria-hidden="true">
        <div className="sky-layer" data-sky="rainbow" />
        <div className="sky-layer" data-sky="sunny" />
        <div className="sky-layer" data-sky="sunset" />
        <div className="sky-layer" data-sky="rainy" />
        <div className="planet-aura-wash" />
        <div className="world-vignette" />
      </div>

      {/* 60fps HTML5 Canvas Ambient Atmospheric Particles */}
      <WeatherParticles weather={weather} />

      <div className="app-shell">
        {/* Minimal Clean Top Chrome */}
        <header className="top-chrome">
          <button
            id="brand-home-btn"
            className="brand-mark"
            type="button"
            aria-label="回到翎语彩虹宇宙首页"
            onClick={() => go("home")}
          >
            <img className="brand-logo" src="/logo.png" alt="翎语徽章" />
            <span className="brand-name">翎语</span>
            <span className="brand-sub">Rainbow Journal</span>
            <span className="brand-planet-pill" id="top-planet-pill">
              <span className="brand-planet-dot" />
              <span id="top-planet-name">{topPlanetName}</span>
            </span>
          </button>

          <div className="top-actions">
            <button
              id="top-bridge-btn"
              className="bridge-charm-btn"
              type="button"
              aria-label="打开现实支持桥梁"
              onClick={() => {
                setDirOpen(false);
                setOpenOverlay("bridge");
              }}
            >
              <img className="bridge-charm-img" src="/art/badge_paper_plane.webp" alt="" />
              <span>现实桥梁</span>
            </button>

            <button
              ref={jarBtnRef}
              id="top-memory-jar-btn"
              className={`jar-trigger${jarPulse ? " jar-pulse" : ""}`}
              type="button"
              aria-label="打开 L2 发光记忆罐"
              onClick={() => {
                setDirOpen(false);
                setOpenOverlay("jar");
              }}
            >
              <img className="jar-trigger-img" src="/art/jar_memory_hero.webp" alt="" />
              <span className="jar-trigger-label">记忆罐</span>
              <span id="jar-count-badge" className="jar-count-badge">{activeMemoryCount}</span>
            </button>

            {productEnabled && (
              <button
                id="top-passport-account-btn"
                className="passport-chrome-btn"
                type="button"
                aria-label="打开登岛护照与账号"
                onClick={() => {
                  setDirOpen(false);
                  setOpenOverlay("passport");
                }}
              >
                <span className={`passport-status-dot${accountStatus === "available" ? "" : " offline"}`} />
                <span>
                  {accountStatus === "loading"
                    ? "连接中…"
                    : accountStatus === "unavailable"
                      ? "本地演示"
                      : accountSession.user?.username ?? "登录 / 护照"}
                </span>
              </button>
            )}

            <button
              ref={dirBtnRef}
              id="directory-toggle-btn"
              className="cloth-clasp-btn"
              type="button"
              aria-expanded={dirOpen}
              aria-controls="directory-popover"
              onClick={(e) => {
                e.stopPropagation();
                setDirOpen((v) => !v);
              }}
            >
              <img className="ui-icon sm chrome-icon" src="/icons/journal.svg" alt="" />
              <span>手账目录</span>
            </button>

            <nav
              ref={dirPopoverRef}
              id="directory-popover"
              className={`directory-popover${dirOpen ? " open" : ""}`}
              aria-label="手账章节目录"
            >
              <div className="directory-head">
                <span className="directory-head-title">彩虹星海目录</span>
                <span className="directory-head-en">7 Chapters</span>
              </div>
              {(
                [
                  { id: "home", label: "心象宇宙首页", en: "Galaxy", dot: "#7449B8" },
                  { id: "theater", label: "星球剧场 · 故事", en: "Theater", dot: "#D66B1F" },
                  { id: "dialogue", label: "旅伴对话 · 谈心簿", en: "Diary", dot: "#D95778" },
                  { id: "canvas", label: "心象画布 × 视角", en: "Canvas", dot: "#6855CC" },
                  { id: "krn", label: "K/R/N × 微行动", en: "Keep · Next", dot: "#C68A25" },
                  { id: "signals", label: "身心状态 · 潮汐", en: "Body Tide", dot: "#1C8E6E" },
                  { id: "archive", label: "2.5D 成长星海", en: "Archive", dot: "#227D8C" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  className={`directory-item${screen === item.id ? " active" : ""}`}
                  data-nav={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                >
                  <span className="directory-item-left">
                    <span className="directory-dot" style={{ background: item.dot }} />
                    {item.label}
                  </span>
                  <small>{item.en}</small>
                </button>
              ))}
              <div className="directory-divider" />
              <button
                id="directory-passport-btn"
                className="directory-item"
                type="button"
                onClick={() => {
                  setDirOpen(false);
                  setOpenOverlay("passport");
                }}
              >
                <span className="directory-item-left">
                  <span className="directory-dot" style={{ background: "#962848" }} />
                  翎语星登岛护照
                </span>
                <small>Passport</small>
              </button>
              <button
                id="directory-bridge-btn"
                className="directory-item"
                type="button"
                onClick={() => {
                  setDirOpen(false);
                  setOpenOverlay("bridge");
                }}
              >
                <span className="directory-item-left">
                  <span className="directory-dot" style={{ background: "#115E48" }} />
                  现实支持桥梁
                </span>
                <small>Real World</small>
              </button>
              <button
                className={`directory-item${screen === "caseforge" ? " active" : ""}`}
                type="button"
                onClick={() => go("caseforge")}
              >
                <span className="directory-item-left">
                  <span className="directory-dot" style={{ background: "#5F4C63" }} />
                  CaseForge · 研发评测
                </span>
                <small>Lab</small>
              </button>
            </nav>
          </div>
        </header>

        <main id="stage-main" ref={stageRef} className="stage-viewport">
          {/* Colorful Protruding Cloth Index Tabs across Screens 2–7 */}
          <nav
            id="book-index-ribbon"
            className={`book-index-ribbon${screen !== "home" ? " visible" : ""}`}
            aria-label="手账彩色布艺书签"
          >
            {(
              [
                { id: "home", hue: "rainbow", dot: "#7449B8", label: "星海扉页" },
                { id: "theater", hue: "amber", dot: "#D66B1F", label: "星球剧场" },
                { id: "dialogue", hue: "peach", dot: "#D95778", label: "旅伴谈心" },
                { id: "canvas", hue: "lavender", dot: "#6855CC", label: "心象画布" },
                { id: "krn", hue: "gold", dot: "#C68A25", label: "K/R/N 卡片" },
                { id: "signals", hue: "mint", dot: "#1C8E6E", label: "身心潮汐" },
                { id: "archive", hue: "teal", dot: "#227D8C", label: "2.5D 星海档案" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                className={`cloth-tab${screen === tab.id ? " active" : ""}`}
                data-nav={tab.id}
                data-tab-hue={tab.hue}
                type="button"
                onClick={() => go(tab.id)}
              >
                <span className="cloth-tab-dot" style={{ background: tab.dot }} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          {screen === "home" && (
            <UniverseHome
              weather={weather}
              onSetWeather={setWeather}
              onEnterPlanetTheater={(pid) => {
                setActivePlanetId(pid);
                setPlanetTheme(pid);
                setKrnPeekPlanet(pid);
                setStoryMode("character");
                go("theater");
                showToast(`已降落 ${PLANETS[pid].name} · 与 ${PLANETS[pid].companionName} 见面`);
              }}
              onEnterPrismRashomon={() => {
                setStoryMode("rashomon");
                setPlanetTheme("rainbow");
                go("theater");
                showToast("已开启四色棱镜 · 同一件事，四种看法");
              }}
              onStartDialogue={(pid) => {
                setDialogueComp(pid);
                setActivePlanetId(pid);
                setPlanetTheme(pid);
                go("dialogue");
              }}
              onOpenPassport={() => setOpenOverlay("passport")}
              onEnterActiveTheater={() => {
                setPlanetTheme(activePlanetId);
                go("theater");
              }}
            />
          )}

          {screen === "theater" && (
            <PlanetTheater
              activePlanetId={activePlanetId}
              storyMode={storyMode}
              storyBeats={storyBeats}
              unlockedBadges={unlockedBadges}
              rashomonId={rashomonId}
              rashomonPicked={rashomonPicked}
              onSelectPlanet={(pid) => {
                setActivePlanetId(pid);
                setPlanetTheme(pid);
                setKrnPeekPlanet(pid);
              }}
              onSetStoryMode={(mode) => {
                setStoryMode(mode);
                if (mode === "rashomon") setPlanetTheme("rainbow");
                else if (planet === "rainbow") setPlanetTheme(activePlanetId);
              }}
              onChooseStoryOption={handleChooseStoryOption}
              onReplayStory={() => {
                setStoryBeats((prev) => ({ ...prev, [activePlanetId]: "start" }));
                showToast("已重新翻开这段星球故事的第一幕");
              }}
              onGoDialogueWithPlanet={(pid) => {
                setDialogueComp(pid);
                setActivePlanetId(pid);
                setPlanetTheme(pid);
                go("dialogue");
              }}
              onGoCanvas={(payload) => {
                if (payload?.fact) {
                  setCanvasFields((prev) => ({ ...prev, fact: payload.fact! }));
                }
                if (payload?.interp) {
                  setCanvasFields((prev) => ({ ...prev, interp: payload.interp! }));
                }
                go("canvas");
                if (payload?.toast) showToast(payload.toast);
              }}
              onSelectRashomonId={(id) => {
                setRashomonId(id);
                setRashomonPicked(["peach", "amber"]);
              }}
              onPickRashomonVoice={handlePickRashomonVoice}
              onShowToast={showToast}
            />
          )}

          {screen === "dialogue" && (
            <CompanionDialogue
              dialogueComp={dialogueComp}
              activePlanetId={activePlanetId}
              customCompName={customCompName}
              activeMood={activeMood}
              messages={activeMessages}
              clues={clues}
              productEnabled={productEnabled}
              liveEnabled={liveEnabled}
              authenticated={authenticated}
              pending={companionPending}
              liveError={companionError}
              memoryRefs={companionMemoryRefs}
              modelConsent={modelConsent}
              useMemories={useMemories}
              onSelectComp={(comp) => {
                setDialogueComp(comp);
                setCompanionError("");
                if (comp in PLANETS) {
                  const pid = comp as CorePlanetId;
                  setActivePlanetId(pid);
                  setPlanetTheme(pid);
                  setKrnPeekPlanet(pid);
                } else if (comp === "weilan" || comp === "qiyu") {
                  const pid = EXTRA_COMPANIONS[comp].planet;
                  setActivePlanetId(pid);
                  setPlanetTheme(pid);
                }
              }}
              onSaveCustomComp={(nm) => {
                setCustomCompName(nm);
                setDialogueComp("custom");
                showToast(`已邀请专属旅伴「${nm}」登岛陪聊`);
              }}
              onSelectMood={(moodId, nextWeather, replyHint) => {
                setActiveMood(moodId);
                setWeather(nextWeather);
                const list = getThreadForComp(dialogueComp);
                setChats((prev) => ({
                  ...prev,
                  [dialogueComp]: [...list, { who: "companion", time: nowTime(), text: replyHint }],
                }));
                showToast(`情绪云已联动天色切换为「${WEATHER_LABELS[nextWeather]}」`);
              }}
              onSendMessage={(text) => void handleSendDialogueMessage(text)}
              onSetModelConsent={setModelConsent}
              onSetUseMemories={setUseMemories}
              onToggleMode={() => {
                chatAbortRef.current?.abort();
                setCompanionPending(false);
                setCompanionError("");
                setModelConsent(false);
                setDemoMode((cur) => !cur);
              }}
              onOpenPassport={() => setOpenOverlay("passport")}
              onStopToCanvas={() => {
                const latestUser = clues.find((c) => c.src === "对话摘录");
                if (latestUser && latestUser.text.length > 6) {
                  setCanvasFields((prev) => ({ ...prev, fact: latestUser.text }));
                }
                go("canvas");
                showToast("已按你的节奏喊停，线索已铺展到五色心象画布");
              }}
              onShowToast={showToast}
            />
          )}

          {screen === "canvas" && (
            <MindCanvas
              fields={canvasFields}
              edited={canvasEdited}
              labMode={labMode}
              labKey={labKey}
              liveConnected={backendReady}
              confirming={confirmingCanvas}
              confirmedServerRevision={confirmedUnderstanding?.understanding.revision ?? null}
              onChangeField={(key, value) => {
                setCanvasFields((prev) => ({ ...prev, [key]: value }));
                setCanvasEdited((prev) => ({ ...prev, [key]: true }));
              }}
              onAskFriend={(fid) => {
                setLabMode("friend");
                setLabKey(fid);
              }}
              onSelectLens={(lid) => {
                setLabMode("lens");
                setLabKey(lid);
              }}
              onAdoptSuggestion={(name, suggestion) => {
                setCanvasFields((prev) => {
                  const cur = prev.interp.trim();
                  if (cur.includes(suggestion)) return prev;
                  return {
                    ...prev,
                    interp: cur ? `${cur}\n（${name}视角参考：${suggestion}）` : suggestion,
                  };
                });
                setCanvasEdited((prev) => ({ ...prev, interp: true }));
                showToast(`已将「${name}」的视角参考轻轻补充进解释卡`);
              }}
              onBackDialogue={() => go("dialogue")}
              onConfirmAndGoKrn={() => void handleConfirmCanvasAndGoKrn()}
            />
          )}

          {screen === "krn" && (
            <KrnCards
              activeKrn={activeKrn}
              krnTexts={krnTexts}
              krnPeekPlanet={krnPeekPlanet}
              selectedMicroAction={selectedMicroAction}
              liveConnected={backendReady}
              rememberForFuture={rememberForFuture}
              sealing={sealingKrn}
              onSelectKrn={setActiveKrn}
              onChangeText={(key, value) => setKrnTexts((prev) => ({ ...prev, [key]: value }))}
              onPickMicroAction={(id, text) => {
                setSelectedMicroAction(id);
                setActiveKrn("next");
                setKrnTexts((prev) => ({ ...prev, next: text }));
                showToast("已填入 2 分钟现实微行动（不做也没关系）");
              }}
              onSwitchPeekPlanet={() => {
                const order: CorePlanetId[] = ["amber", "peach", "mint", "lavender"];
                setKrnPeekPlanet((cur) => order[(order.indexOf(cur) + 1) % order.length]);
              }}
              onSetRememberForFuture={setRememberForFuture}
              onSeal={(el) => void handleSealKrn(el)}
              onGoArchive={() => go("archive")}
              onOpenBridge={() => setOpenOverlay("bridge")}
              onShowToast={showToast}
            />
          )}

          {screen === "signals" && (
            <BodySignals
              metric={signalMetric}
              selectedDayIdx={selectedDayIdx}
              weekData={weekData}
              privacyLocalOnly={privacyLocalOnly}
              privacyPaused={privacyPaused}
              journey={liveEnabled && authenticated ? journey : undefined}
              onSelectMetric={setSignalMetric}
              onSelectDay={setSelectedDayIdx}
              onSaveDayNote={(idx, note) => {
                setWeekData((prev) => prev.map((d, i) => (i === idx ? { ...d, note } : d)));
                showToast(`已保存 ${weekData[idx]?.date ?? ""} 的本机体感记录`);
              }}
              onToggleLocalOnly={() => {
                setPrivacyLocalOnly((cur) => {
                  const next = !cur;
                  showToast(next ? "已锁定仅本机暂存" : "已切换为临时阅读模式");
                  return next;
                });
              }}
              onTogglePaused={() => {
                setPrivacyPaused((cur) => {
                  const next = !cur;
                  showToast(next ? "已暂停体征对照提示，随时可恢复" : "已恢复温和基线对照");
                  return next;
                });
              }}
            />
          )}

          {screen === "archive" && (
            <GrowthArchive
              months={archiveMonths}
              activeMonth={mergedArchives[archiveMonth] ? archiveMonth : archiveMonths[0] ?? "2026-11"}
              entries={mergedArchives[archiveMonth] ?? mergedArchives[archiveMonths[0]] ?? []}
              tiltMode={archiveTilt}
              planetFilter={archivePlanetFilter}
              unlockedBadges={unlockedBadges}
              persistedCount={liveEnabled && authenticated ? journey.cards.length : 0}
              onSetTilt={setArchiveTilt}
              onSetMonth={setArchiveMonth}
              onFilterPlanet={setArchivePlanetFilter}
              onOpenDetail={(entryId) => {
                setDetailEntryId(entryId);
                setOpenOverlay("detail");
              }}
              onClickBadge={(badgeId) => {
                const b = BADGES.find((item) => item.id === badgeId);
                if (!b) return;
                if (unlockedBadges.includes(b.id)) {
                  showToast(`${b.storyRef} — ${b.note}`);
                } else {
                  setStoryMode(b.planet === "rainbow" ? "rashomon" : "character");
                  if (b.planet !== "rainbow") {
                    setActivePlanetId(b.planet);
                    setPlanetTheme(b.planet);
                  }
                  go("theater");
                  showToast(`前往星球剧场解锁「${b.name}」`);
                }
              }}
            />
          )}

          {screen === "caseforge" && <CaseForgeLab onBackHome={() => go("home")} />}
        </main>
      </div>

      {/* 4 Interactive Overlays */}
      <UniverseOverlays
        openOverlay={openOverlay}
        planetTheme={planet}
        detailEntry={activeDetailEntry}
        onUpdateFollowupStatus={(entryId, status: FollowupStatus) => {
          setLocalArchives((prev) => {
            const next: Record<string, ArchiveEntry[]> = {};
            for (const [m, arr] of Object.entries(prev)) {
              next[m] = arr.map((e) => (e.id === entryId ? { ...e, followupStatus: status } : e));
            }
            return next;
          });
        }}
        onSaveFollowup={(entryId, text) => {
          setLocalArchives((prev) => {
            const next: Record<string, ArchiveEntry[]> = {};
            for (const [m, arr] of Object.entries(prev)) {
              next[m] = arr.map((e) => (e.id === entryId ? { ...e, followup: text } : e));
            }
            return next;
          });
          showToast("已保存「后来呢？」现实回访补记");
        }}
        onDeleteArchiveEntry={(entryId) => {
          const target = activeDetailEntry;
          if (target?.persistedCardId) {
            const serverCard = journey.cards.find((c) => c.card_id === target.persistedCardId);
            if (serverCard) void journey.removeCard(serverCard);
          } else {
            setLocalArchives((prev) => {
              const next: Record<string, ArchiveEntry[]> = {};
              for (const [m, arr] of Object.entries(prev)) {
                next[m] = arr.filter((e) => e.id !== entryId);
              }
              return next;
            });
          }
          setOpenOverlay(null);
          showToast("已永久删除该条星岛记录");
        }}
        memories={mergedMemories}
        onToggleMemoryPause={(memId) => {
          const target = mergedMemories.find((m) => m.id === memId);
          if (target?.persistedCardId) {
            const card = journey.cards.find((c) => c.card_id === target.persistedCardId);
            if (card) {
              void journey.setCardMemory(card, !card.remember_for_future);
              showToast(card.remember_for_future ? "已暂停该条云端经历卡记忆" : "已恢复该条云端经历卡记忆");
            }
            return;
          }
          setLocalMemories((prev) =>
            prev.map((m) => {
              if (m.id !== memId) return m;
              const nextPaused = !m.paused;
              showToast(nextPaused ? "已暂停该条记忆参考" : "已恢复该条记忆");
              return { ...m, paused: nextPaused };
            }),
          );
        }}
        onDeleteMemory={(memId) => {
          const target = mergedMemories.find((m) => m.id === memId);
          if (target?.persistedCardId) {
            const card = journey.cards.find((c) => c.card_id === target.persistedCardId);
            if (card) void journey.removeCard(card);
            showToast("已从云端账号彻底移除该条经历卡");
            return;
          }
          setLocalMemories((prev) => prev.filter((m) => m.id !== memId));
          showToast("已从记忆罐彻底移除该条记忆");
        }}
        passportNickname={passportNickname}
        onSavePassportNickname={setPassportNickname}
        accountLiveEnabled={productEnabled}
        accountStatus={accountStatus}
        accountSession={accountSession}
        accountApi={accountApi}
        onAccountSessionChange={onAccountSessionChange}
        onRefreshAccount={onRefreshAccount}
        bridgeContacts={bridgeContacts}
        bridgeTemplateIdx={bridgeTemplateIdx}
        supportNotice={liveEnabled ? journey.support : undefined}
        onAddBridgeContact={(name, note) => {
          setBridgeContacts((prev) => [...prev, { name, note }]);
          showToast(`已将「${name}」记入本机通讯贴纸`);
        }}
        onPickBridgeTemplate={(idx, tpl) => {
          setBridgeTemplateIdx(idx);
          if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(tpl).catch(() => {});
          }
          showToast("已切换并复制破冰消息，可直接发给信任的人");
        }}
        onOpenOverlay={(kind) => {
          setDirOpen(false);
          setOpenOverlay(kind);
        }}
        onClose={() => setOpenOverlay(null)}
        onShowToast={showToast}
      />

      {/* Top-Center Warm Parchment Toast */}
      <div id="parchment-toast" className={`parchment-toast${toastShow ? " show" : ""}`} role="status" aria-live="polite">
        <img className="ui-icon sm brass" src="/icons/sparkle.svg" alt="" />
        <span id="parchment-toast-text">{toastMsg}</span>
      </div>
    </>
  );
}
