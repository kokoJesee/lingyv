"use client";

import { useEffect, useRef } from "react";
import type { WeatherMode } from "@/lib/universe-data";

const RAINBOW_HUES = [
  "246, 152, 184",
  "248, 194, 118",
  "114, 224, 192",
  "166, 154, 246",
  "142, 206, 250",
];

type Particle = {
  x: number;
  y: number;
  r: number;
  vx?: number;
  vy?: number;
  phase?: number;
  twinkle?: number;
  spark?: boolean;
  hue?: string;
  baseX?: number;
  driftAmp?: number;
  freq?: number;
  len?: number;
  speed?: number;
  alpha?: number;
  width?: number;
};

type Ripple = { x: number; y: number; r: number; maxR: number; alpha: number };

export function WeatherParticles({ weather }: { weather: WeatherMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const weatherRef = useRef<WeatherMode>(weather);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];
    let ripples: Ripple[] = [];
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let rafId = 0;
    let lastTime = performance.now();

    function seedParticles(mode: WeatherMode) {
      particles = [];
      ripples = [];
      if (mode === "rainbow") {
        const count = prefersReduced ? 22 : 52;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.6 + Math.random() * 3.1,
            vx: 0.08 + (Math.random() - 0.5) * 0.34,
            vy: -0.14 - Math.random() * 0.34,
            phase: Math.random() * Math.PI * 2,
            twinkle: 0.9 + Math.random() * 1.5,
            spark: Math.random() > 0.56,
            hue: RAINBOW_HUES[i % RAINBOW_HUES.length],
          });
        }
      } else if (mode === "sunny") {
        const count = prefersReduced ? 18 : 42;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.4 + Math.random() * 2.8,
            vx: (Math.random() - 0.5) * 0.24,
            vy: -0.14 - Math.random() * 0.32,
            phase: Math.random() * Math.PI * 2,
            twinkle: 0.9 + Math.random() * 1.4,
            spark: Math.random() > 0.7,
          });
        }
      } else if (mode === "sunset") {
        const count = prefersReduced ? 16 : 38;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 2.0 + Math.random() * 3.4,
            baseX: Math.random() * width,
            driftAmp: 18 + Math.random() * 36,
            vy: -0.18 - Math.random() * 0.28,
            phase: Math.random() * Math.PI * 2,
            freq: 0.6 + Math.random() * 1.0,
            hue: Math.random() > 0.4 ? "255, 214, 134" : "248, 178, 152",
          });
        }
      } else {
        const count = prefersReduced ? 28 : 84;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * (width + 180) - 90,
            y: Math.random() * height,
            r: 1,
            len: 14 + Math.random() * 22,
            speed: 4.1 + Math.random() * 3.5,
            alpha: 0.16 + Math.random() * 0.28,
            width: 0.8 + Math.random() * 0.7,
          });
        }
      }
    }

    function drawParticles(mode: WeatherMode, tSec: number) {
      if (!ctx) return;
      if (mode === "rainbow") {
        const ribbonGrad = ctx.createLinearGradient(0, 0, width, height * 0.35);
        ribbonGrad.addColorStop(0, "rgba(246, 174, 202, 0.06)");
        ribbonGrad.addColorStop(0.35, "rgba(255, 220, 152, 0.06)");
        ribbonGrad.addColorStop(0.68, "rgba(138, 232, 202, 0.06)");
        ribbonGrad.addColorStop(1, "rgba(176, 162, 250, 0.07)");
        ctx.fillStyle = ribbonGrad;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.14);
        ctx.bezierCurveTo(
          width * 0.33, height * (0.06 + 0.025 * Math.sin(tSec * 0.45)),
          width * 0.66, height * (0.22 + 0.025 * Math.cos(tSec * 0.4)),
          width, height * 0.11,
        );
        ctx.lineTo(width, height * 0.28);
        ctx.bezierCurveTo(
          width * 0.64, height * (0.34 + 0.02 * Math.sin(tSec * 0.38)),
          width * 0.32, height * (0.20 + 0.02 * Math.cos(tSec * 0.42)),
          0, height * 0.30,
        );
        ctx.closePath();
        ctx.fill();

        for (const p of particles) {
          const pulse = 0.45 + 0.55 * Math.sin(tSec * (p.twinkle ?? 1) + (p.phase ?? 0));
          const alpha = 0.28 + pulse * 0.52;
          const hue = p.hue ?? RAINBOW_HUES[0];
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4);
          grad.addColorStop(0, `rgba(255, 252, 248, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.48, `rgba(${hue}, ${(alpha * 0.54).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${hue}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
          if (p.spark) {
            ctx.strokeStyle = `rgba(255, 252, 246, ${(alpha * 0.88).toFixed(3)})`;
            ctx.lineWidth = 0.95;
            const s = p.r * 2.1;
            ctx.beginPath();
            ctx.moveTo(p.x - s, p.y);
            ctx.lineTo(p.x + s, p.y);
            ctx.moveTo(p.x, p.y - s);
            ctx.lineTo(p.x, p.y + s);
            ctx.stroke();
          }
        }
      } else if (mode === "sunny") {
        for (const p of particles) {
          const pulse = 0.45 + 0.55 * Math.sin(tSec * (p.twinkle ?? 1) + (p.phase ?? 0));
          const alpha = 0.26 + pulse * 0.52;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
          grad.addColorStop(0, `rgba(255, 236, 178, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(229, 186, 102, ${(alpha * 0.42).toFixed(3)})`);
          grad.addColorStop(1, "rgba(229, 186, 102, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
          if (p.spark) {
            ctx.strokeStyle = `rgba(255, 249, 230, ${(alpha * 0.88).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            const s = p.r * 2.1;
            ctx.beginPath();
            ctx.moveTo(p.x - s, p.y);
            ctx.lineTo(p.x + s, p.y);
            ctx.moveTo(p.x, p.y - s);
            ctx.lineTo(p.x, p.y + s);
            ctx.stroke();
          }
        }
      } else if (mode === "sunset") {
        for (const p of particles) {
          const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 1.6 + (p.phase ?? 0)));
          const rad = p.r * (2.6 + glow * 1.8);
          const hue = p.hue ?? "255, 214, 134";
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          grad.addColorStop(0, `rgba(255, 246, 214, ${(0.82 * glow).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(${hue}, ${(0.52 * glow).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${hue}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.lineCap = "round";
        for (const p of particles) {
          ctx.strokeStyle = `rgba(218, 214, 248, ${(p.alpha ?? 0.22).toFixed(3)})`;
          ctx.lineWidth = p.width ?? 1;
          const len = p.len ?? 18;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - len * 0.24, p.y + len);
          ctx.stroke();
        }
        for (const rp of ripples) {
          ctx.strokeStyle = `rgba(212, 206, 246, ${rp.alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles(weatherRef.current);
      if (prefersReduced) {
        ctx.clearRect(0, 0, width, height);
        drawParticles(weatherRef.current, 0);
      }
    }

    function onPointerMove(e: PointerEvent) {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      pointerX = Math.max(-1, Math.min(1, nx));
      pointerY = Math.max(-1, Math.min(1, ny));
    }

    let prevMode = weatherRef.current;

    function loop(now: number) {
      if (!ctx) return;
      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;
      const mode = weatherRef.current;
      if (mode !== prevMode) {
        prevMode = mode;
        seedParticles(mode);
        if (prefersReduced) {
          ctx.clearRect(0, 0, width, height);
          drawParticles(mode, 0);
        }
      }

      if (!prefersReduced) {
        const ease = 1 - Math.pow(0.9, dt);
        smoothX += (pointerX - smoothX) * ease;
        smoothY += (pointerY - smoothY) * ease;

        const layers = document.querySelectorAll<HTMLElement>("[data-parallax]");
        for (let i = 0; i < layers.length; i++) {
          const el = layers[i];
          const depth = parseFloat(el.getAttribute("data-parallax") || "0") || 0;
          const tx = smoothX * depth * 16;
          const ty = smoothY * depth * 10;
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }

        const tSec = now * 0.001;
        if (mode === "rainbow" || mode === "sunny") {
          for (const p of particles) {
            p.x += ((p.vx ?? 0) + Math.sin(tSec * 0.75 + (p.phase ?? 0)) * 0.18) * dt;
            p.y += (p.vy ?? -0.2) * dt;
            if (p.y < -14) {
              p.y = height + 12;
              p.x = Math.random() * width;
            }
            if (p.x < -14) p.x = width + 14;
            if (p.x > width + 14) p.x = -14;
          }
        } else if (mode === "sunset") {
          for (const p of particles) {
            p.y += (p.vy ?? -0.22) * dt;
            p.x = (p.baseX ?? p.x) + Math.sin(tSec * (p.freq ?? 0.8) + (p.phase ?? 0)) * (p.driftAmp ?? 24);
            if (p.y < -16) {
              p.y = height + 16;
              p.baseX = Math.random() * width;
            }
          }
        } else {
          for (const p of particles) {
            const sp = p.speed ?? 5;
            p.x -= sp * 0.24 * dt;
            p.y += sp * dt;
            if (p.y > height + 20) {
              if (ripples.length < 18 && Math.random() > 0.68) {
                ripples.push({ x: p.x, y: height - 18 - Math.random() * 88, r: 2, maxR: 14 + Math.random() * 14, alpha: 0.36 });
              }
              p.y = -24 - Math.random() * 40;
              p.x = Math.random() * (width + 180);
            }
          }
          for (let j = ripples.length - 1; j >= 0; j--) {
            const rp = ripples[j];
            rp.r += 0.45 * dt;
            rp.alpha -= 0.011 * dt;
            if (rp.alpha <= 0 || rp.r >= rp.maxR) ripples.splice(j, 1);
          }
        }

        ctx.clearRect(0, 0, width, height);
        drawParticles(mode, tSec);
      }

      rafId = window.requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!prefersReduced) window.addEventListener("pointermove", onPointerMove);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      if (!prefersReduced) window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  return <canvas ref={canvasRef} id="weather-canvas" aria-hidden="true" />;
}
