"use client";

import { useEffect, useState } from "react";
import {
  CORE_PLANET_ORDER,
  PLANETS,
  TICKER_PLANETS,
  WEATHER_LABELS,
  type CorePlanetId,
  type WeatherMode,
} from "@/lib/universe-data";

export interface UniverseHomeProps {
  weather: WeatherMode;
  onSetWeather: (w: WeatherMode) => void;
  onEnterPlanetTheater: (pid: CorePlanetId) => void;
  onEnterPrismRashomon: () => void;
  onStartDialogue: (pid: CorePlanetId) => void;
  onOpenPassport: () => void;
  onEnterActiveTheater: () => void;
}

export function UniverseHome({
  weather,
  onSetWeather,
  onEnterPlanetTheater,
  onEnterPrismRashomon,
  onStartDialogue,
  onOpenPassport,
  onEnterActiveTheater,
}: UniverseHomeProps) {
  const [whisperPlanet, setWhisperPlanet] = useState<CorePlanetId>("amber");
  const [whisperTouched, setWhisperTouched] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % TICKER_PLANETS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const wp = PLANETS[whisperPlanet];
  const tickerPlanetId = TICKER_PLANETS[tickerIdx % TICKER_PLANETS.length];
  const tickerPlanet = PLANETS[tickerPlanetId];

  function handleHoverPlanet(pid: CorePlanetId) {
    setWhisperPlanet(pid);
    setWhisperTouched(true);
  }

  return (
    <section id="screen-home" className="screen active" aria-label="心象宇宙首页">
      <div className="home-stage">
        {/* Left Torn-Edge Cotton Rainbow Frontispiece */}
        <article className="home-frontispiece deckle-note paper-grain">
          <img className="washi-tape home-washi-top" src="/stationery/washi-gold-botanical.svg" alt="" aria-hidden="true" />
          <img className="washi-tape home-washi-corner" src="/stationery/washi-mint-aurora.svg" alt="" aria-hidden="true" />
          <img className="home-flowers-corner" src="/stationery/pressed-flowers.svg" alt="" aria-hidden="true" />

          <div className="frontispiece-crest frame-gold-9slice">
            <div className="frontispiece-date tabular-nums">
              <img className="ui-icon sm brass" src="/icons/sparkle.svg" alt="" />
              <span id="home-date-weather">2026年11月19日 · {WEATHER_LABELS[weather]}</span>
            </div>
            <h1 className="frontispiece-title">一本装着四颗彩虹星球的心象手账本</h1>
            <p className="frontispiece-lead">不打分，不说教。先听一颗星球的小故事，聊顺了就铺成画布，收起手账轻盈走回现实。</p>
          </div>

          <div className="frontispiece-cta-row">
            <button id="home-enter-theater" className="btn-planet-primary" type="button" onClick={onEnterActiveTheater}>
              <img className="ui-icon sm cream" src="/icons/sparkle.svg" alt="" />
              <span>踏入星球剧场 · 今日漫游</span>
            </button>
            <button id="home-start-dialogue" className="btn-paper-secondary" type="button" onClick={() => onStartDialogue("peach")}>
              <img className="ui-icon sm" src="/icons/journal.svg" alt="" />
              <span>翻开谈心簿</span>
            </button>
            <button id="home-open-passport" className="btn-soft-ghost" type="button" onClick={onOpenPassport}>
              <img className="ui-icon sm brass" src="/icons/privacy-shield.svg" alt="" />
              <span>登岛护照</span>
            </button>
          </div>

          <div className="home-whisper-slip">
            <img id="home-whisper-avatar" className="home-whisper-avatar die-cut-sm" src={wp.avatarImg} alt={`旅伴${wp.companionName}`} />
            <div>
              <div className="home-whisper-name">
                <strong id="home-whisper-name">{wp.companionName} · {wp.species}</strong>
                <span id="home-whisper-planet">{wp.name} · {wp.subtitle}</span>
              </div>
              <p id="home-whisper-text" className="home-whisper-text">
                {whisperTouched ? wp.greeting : "悬停右侧任意一颗彩虹星球看看近况，点开就能飞去它的故事剧场或谈心簿。"}
              </p>
            </div>
          </div>

          <div className="home-orbit-words" aria-hidden="true">
            <span>倾听</span>
            <span>多视角</span>
            <span>留白</span>
            <span>微行动</span>
            <span>走向真实</span>
          </div>
        </article>

        {/* Right CSS 3D Tilted Rainbow Orbital Galaxy */}
        <div className="galaxy-column">
          <div className="galaxy-stage" id="home-galaxy-stage">
            <img className="galaxy-cloud-far" data-parallax="0.24" src="/art/clouds_parallax_far.webp" alt="" aria-hidden="true" />

            <svg className="galaxy-orbit-svg" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <defs>
                <linearGradient id="rainbow-orbit-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E86D8A" stopOpacity="0.72" />
                  <stop offset="33%" stopColor="#E5A238" stopOpacity="0.72" />
                  <stop offset="66%" stopColor="#24A07E" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#7261D8" stopOpacity="0.72" />
                </linearGradient>
              </defs>
              <ellipse cx="400" cy="220" rx="306" ry="132" fill="none" stroke="url(#rainbow-orbit-grad)" strokeWidth="2.2" strokeDasharray="8 8" transform="rotate(-6 400 220)" />
              <ellipse cx="400" cy="220" rx="218" ry="94" fill="none" stroke="rgba(200, 155, 75, 0.45)" strokeWidth="1.4" strokeDasharray="4 7" transform="rotate(8 400 220)" />
            </svg>

            <button
              className="galaxy-prism-hub"
              id="home-prism-hub"
              data-parallax="0.46"
              type="button"
              aria-label="进入四色棱镜多视角碰撞剧场"
              onClick={onEnterPrismRashomon}
            >
              <img className="galaxy-prism-img" src="/art/planet_prism_hub.webp" alt="中央四色棱镜星环" />
              <span className="galaxy-hub-pill">四色棱镜 · 同一件事四种看法</span>
            </button>

            {CORE_PLANET_ORDER.map((pid, idx) => {
              const p = PLANETS[pid];
              const depth = [0.62, 0.7, 0.66, 0.74][idx];
              return (
                <button
                  key={pid}
                  className="orbit-planet-node"
                  data-orbit-planet={pid}
                  data-parallax={String(depth)}
                  style={{ left: `${p.orbitPos.x}%`, top: `${p.orbitPos.y}%` }}
                  type="button"
                  onMouseEnter={() => handleHoverPlanet(pid)}
                  onFocus={() => handleHoverPlanet(pid)}
                  onClick={() => onEnterPlanetTheater(pid)}
                >
                  <span className="orbit-planet-sphere">
                    <img className="orbit-planet-img" src={p.planetImg} alt={`${p.name}${p.subtitle}`} />
                    <span className="orbit-comp-chip">
                      <img src={p.avatarImg} alt={p.companionName} />
                    </span>
                  </span>
                  <span className="orbit-planet-tag">{p.name} · {p.companionName}</span>
                </button>
              );
            })}

            <img className="galaxy-cloud-near" data-parallax="0.92" src="/art/clouds_parallax_near.webp" alt="" aria-hidden="true" />
          </div>

          <div className="home-lower-bar">
            <div className="weather-medallion-bar" role="group" aria-label="切换星海天色">
              {(
                [
                  { id: "rainbow", label: "彩虹星海", img: "/art/planet_prism_hub.webp" },
                  { id: "sunny", label: "晴朗晨光", img: "/art/icon_weather_sun.webp" },
                  { id: "sunset", label: "落日暖湾", img: "/art/icon_weather_sunset.webp" },
                  { id: "rainy", label: "细雨星夜", img: "/art/icon_weather_rain.webp" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  className={`weather-btn${weather === item.id ? " active" : ""}`}
                  data-weather-btn={item.id}
                  type="button"
                  onClick={() => onSetWeather(item.id)}
                >
                  <img src={item.img} alt="" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <button
              id="home-story-ticker"
              className="story-ticker-strip"
              type="button"
              data-ticker-planet={tickerPlanetId}
              onClick={() => onEnterPlanetTheater(tickerPlanetId)}
            >
              <span className="story-ticker-badge" id="ticker-planet-badge">{tickerPlanet.name}近况</span>
              <span className="story-ticker-text" id="ticker-story-text">{tickerPlanet.ticker}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
