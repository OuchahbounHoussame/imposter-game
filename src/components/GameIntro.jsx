import React, { useEffect, useRef, useState } from "react";
import { setSoundMuted } from "./sound";

/**
 * GameIntro Component
 * ─────────────────────────────────────────────────────────────────────────────
 * 60 FPS Vector Animation of a Detective walking along a charging loading track.
 * Mandatory entry: User MUST click the "ابدأ اللعبة" button when loading hits 100%.
 */
export default function GameIntro({ onFinish }) {
  const canvasRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const animFrameId = useRef(null);
  const audioCtxRef = useRef(null);

  // ── Web Audio API Sound Generator ─────────────────────────────────────────
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (AudioClass) {
        audioCtxRef.current = new AudioClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playStepSound = () => {
    try {
      const actx = getAudioContext();
      if (!actx) return;
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const gain = actx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(120 + Math.random() * 40, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.05);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  };

  const playCluePing = () => {
    try {
      const actx = getAudioContext();
      if (!actx) return;
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const gain = actx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.15);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  };

  const playUnlockSound = () => {
    try {
      const actx = getAudioContext();
      if (!actx) return;
      const now = actx.currentTime;

      // Sub Bass
      const osc1 = actx.createOscillator();
      const gain1 = actx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(180, now);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 0.8);
      gain1.gain.setValueAtTime(0.4, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc1.connect(gain1);
      gain1.connect(actx.destination);
      osc1.start(now);
      osc1.stop(now + 0.9);

      // Cyber Chime
      const osc2 = actx.createOscillator();
      const gain2 = actx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(523.25, now);
      osc2.frequency.setValueAtTime(659.25, now + 0.12);
      osc2.frequency.setValueAtTime(783.99, now + 0.24);
      osc2.frequency.setValueAtTime(1046.5, now + 0.36);
      gain2.gain.setValueAtTime(0.18, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc2.connect(gain2);
      gain2.connect(actx.destination);
      osc2.start(now);
      osc2.stop(now + 0.8);
    } catch (e) {}
  };

  // Guarantee isReady triggers at 3.6s
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 3600);
    return () => clearTimeout(timer);
  }, []);

  // ── Canvas Setup & Animation Loop ─────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let totalDuration = 3.6;
    let progress = 0;
    let isCompleted = false;
    const characterColor = "#C9A15A";
    const lensScannerActive = true;

    // Clues on the loading rail
    const clues = [
      { progress: 0.28, found: false, icon: "🐾" },
      { progress: 0.60, found: false, icon: "⚡" },
      { progress: 0.85, found: false, icon: "🧵" },
    ];

    // Background floating dust particles
    const bgParticles = [];
    for (let i = 0; i < 35; i++) {
      bgParticles.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.02,
        speedY: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    const sparks = [];
    let stepCycleTimer = 0;
    const STEP_INTERVAL = 0.26;
    let lastTime = performance.now();
    let currentWalkTime = 0;

    const resizeCanvas = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = rect.width || window.innerWidth;
      const h = rect.height || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Helpers
    function roundRect(c, x, y, width, height, radius) {
      c.beginPath();
      c.moveTo(x + radius, y);
      c.lineTo(x + width - radius, y);
      c.quadraticCurveTo(x + width, y, x + width, y + radius);
      c.lineTo(x + width, y + height - radius);
      c.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      c.lineTo(x + radius, y + height);
      c.quadraticCurveTo(x, y + height, x, y + height - radius);
      c.lineTo(x, y + radius);
      c.quadraticCurveTo(x, y, x + radius, y);
      c.closePath();
    }

    function shadeColor(color, percent) {
      let num = parseInt(color.slice(1), 16),
        amt = Math.round(2.55 * percent),
        R = (num >> 16) + amt,
        B = ((num >> 8) & 0x00ff) + amt,
        G = (num & 0x0000ff) + amt;
      return (
        "#" +
        (
          0x1000000 +
          (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
          (B < 255 ? (B < 1 ? 0 : B) : 255) * 0x100 +
          (G < 255 ? (G < 1 ? 0 : G) : 255)
        )
          .toString(16)
          .slice(1)
      );
    }

    // Detective Vector Renderer
    function drawDetective(cx, cy, walkPhase, color) {
      ctx.save();
      ctx.translate(cx, cy);

      const bodyBob = Math.abs(Math.sin(walkPhase * 2)) * 4;
      const leftLegAngle = Math.sin(walkPhase) * 0.55;
      const rightLegAngle = -Math.sin(walkPhase) * 0.55;
      const legLength = 16;
      const legWidth = 9;

      // 1. BACK LEG
      ctx.save();
      ctx.translate(-7, 6 - bodyBob);
      ctx.rotate(rightLegAngle);
      ctx.fillStyle = shadeColor(color, -25);
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2.5;
      roundRect(ctx, -legWidth / 2, 0, legWidth, legLength, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 2. BACKPACK
      ctx.save();
      ctx.fillStyle = shadeColor(color, -15);
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2.5;
      roundRect(ctx, -26, -26 - bodyBob, 11, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 3. MAIN BODY
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2.5;
      roundRect(ctx, -16, -34 - bodyBob, 32, 40, 14);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 4. FRONT LEG
      ctx.save();
      ctx.translate(5, 6 - bodyBob);
      ctx.rotate(leftLegAngle);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2.5;
      roundRect(ctx, -legWidth / 2, 0, legWidth, legLength, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5. VISOR & FEDORA HAT
      ctx.save();
      ctx.fillStyle = "#bae6fd";
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2.5;
      roundRect(ctx, 4, -28 - bodyBob, 17, 14, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(12, -24 - bodyBob, 4.5, 2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Fedora Hat
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      roundRect(ctx, -18, -40 - bodyBob, 42, 6, 3);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -11, -52 - bodyBob, 28, 14, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#C9A15A";
      ctx.fillRect(-10, -42 - bodyBob, 26, 3);
      ctx.restore();

      // 6. MAGNIFYING GLASS & HAND
      ctx.save();
      const armBob = Math.sin(walkPhase) * 2;
      const loupeAngle = 0.55 + Math.sin(walkPhase) * 0.12;

      ctx.translate(14, -12 - bodyBob + armBob);
      ctx.rotate(loupeAngle);

      ctx.fillStyle = color;
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2;
      roundRect(ctx, -4, -4, 14, 8, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1.5;
      roundRect(ctx, 8, -2.5, 18, 5, 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(28, 0);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3.5;
      ctx.fillStyle = "rgba(186, 230, 253, 0.35)";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, -Math.PI * 0.7, -Math.PI * 0.2);
      ctx.stroke();

      if (lensScannerActive) {
        ctx.save();
        const beamGrad = ctx.createRadialGradient(0, 0, 5, 45, 0, 95);
        beamGrad.addColorStop(0, "rgba(201, 161, 90, 0.75)");
        beamGrad.addColorStop(0.5, "rgba(201, 161, 90, 0.2)");
        beamGrad.addColorStop(1, "transparent");

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(85, -28);
        ctx.lineTo(85, 28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();
      ctx.restore();
    }

    // Main 60 FPS Render Loop
    const render = (time) => {
      const rect = canvas.getBoundingClientRect();
      const W = rect.width || window.innerWidth;
      const H = rect.height || window.innerHeight;
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const lineMargin = Math.min(W * 0.12, 100);
      const lineStartX = lineMargin;
      const lineEndX = W - lineMargin;
      const lineTrackWidth = Math.max(lineEndX - lineStartX, 50);
      const lineY = H * 0.52;
      const lineThickness = 12;

      if (!isCompleted) {
        progress += dt / totalDuration;
        currentWalkTime += dt * 7.5;

        stepCycleTimer += dt;
        if (stepCycleTimer >= STEP_INTERVAL) {
          playStepSound();
          stepCycleTimer = 0;
          sparks.push({
            x: lineStartX + lineTrackWidth * progress,
            y: lineY + 6,
            vx: (Math.random() - 0.5) * 30,
            vy: -Math.random() * 25,
            life: 0.5,
            color: "#C9A15A",
          });
        }

        clues.forEach((c) => {
          if (!c.found && progress >= c.progress) {
            c.found = true;
            playCluePing();
            for (let i = 0; i < 12; i++) {
              sparks.push({
                x: lineStartX + lineTrackWidth * c.progress,
                y: lineY - 10,
                vx: (Math.random() - 0.5) * 70,
                vy: (Math.random() - 0.5) * 70,
                life: 0.8,
                color: "#eab308",
              });
            }
          }
        });

        if (progress >= 1.0) {
          progress = 1.0;
          isCompleted = true;
          playUnlockSound();
          setIsReady(true);
        }
      }

      // 1. Clear Screen
      ctx.clearRect(0, 0, W, H);

      // 2. Ambient Floating Stars
      bgParticles.forEach((p) => {
        p.x = (p.x + p.speedX * dt + 1) % 1;
        p.y = (p.y + p.speedY * dt + 1) % 1;
        ctx.fillStyle = `rgba(201, 161, 90, ${p.opacity * 0.35})`;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Track Base (Dark Slot)
      ctx.save();
      ctx.fillStyle = "rgba(15, 17, 21, 0.9)";
      ctx.strokeStyle = "rgba(51, 65, 85, 0.7)";
      ctx.lineWidth = 2;
      roundRect(
        ctx,
        lineStartX - 4,
        lineY - lineThickness / 2 - 3,
        lineTrackWidth + 8,
        lineThickness + 6,
        8
      );
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(71, 85, 105, 0.5)";
      ctx.lineWidth = 1.5;
      for (let t = lineStartX; t <= lineEndX; t += lineTrackWidth / 20) {
        ctx.beginPath();
        ctx.moveTo(t, lineY + 10);
        ctx.lineTo(t, lineY + 16);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Charged Glowing Line
      const currentFillWidth = Math.max(lineTrackWidth * progress, 0);
      if (currentFillWidth > 0) {
        ctx.save();
        ctx.shadowColor = characterColor;
        ctx.shadowBlur = 18;

        const lineGrad = ctx.createLinearGradient(
          lineStartX,
          lineY,
          lineStartX + currentFillWidth,
          lineY
        );
        lineGrad.addColorStop(0, "#8A641B");
        lineGrad.addColorStop(0.7, characterColor);
        lineGrad.addColorStop(1, "#E4C98A");

        ctx.fillStyle = lineGrad;
        roundRect(
          ctx,
          lineStartX,
          lineY - lineThickness / 2,
          currentFillWidth,
          lineThickness,
          6
        );
        ctx.fill();
        ctx.restore();
      }

      // 5. Draw Clues
      clues.forEach((c) => {
        const clueX = lineStartX + lineTrackWidth * c.progress;
        const isDiscovered = progress >= c.progress;

        ctx.save();
        ctx.fillStyle = isDiscovered ? "#eab308" : "#334155";
        ctx.beginPath();
        ctx.arc(clueX, lineY, 6, 0, Math.PI * 2);
        ctx.fill();

        if (isDiscovered) {
          ctx.font = "16px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(c.icon, clueX, lineY - 20);
        }
        ctx.restore();
      });

      // 6. Draw Walking Detective
      const charX = lineStartX + currentFillWidth;
      const charY = lineY - 2;
      const walkCycle = isCompleted ? 0 : currentWalkTime;
      drawDetective(charX, charY, walkCycle, characterColor);

      // 7. Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
        } else {
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.life;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.5 * s.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;
        }
      }

      // 8. Percentage Display
      ctx.save();
      const percentInt = Math.floor(progress * 100);
      ctx.textAlign = "center";
      ctx.font = '900 48px "Amiri", Georgia, serif';
      ctx.fillStyle = "#E4C98A";
      ctx.shadowColor = characterColor;
      ctx.shadowBlur = 12;
      ctx.fillText(`${percentInt}%`, W / 2, H * 0.28);

      ctx.shadowBlur = 0;
      ctx.font = '700 13px "Segoe UI", Tahoma, sans-serif';
      ctx.fillStyle = "#8B8F9A";
      let statusText = "جاري كشف أدلة الموقع...";
      if (percentInt > 30 && percentInt < 70)
        statusText = "تحليل تحركات الغريب المشتبه به...";
      if (percentInt >= 70 && percentInt < 100)
        statusText = "تجهيز ملف التحقيق...";
      if (percentInt >= 100) statusText = "تم التحديد: الملف جاهز!";
      ctx.fillText(statusText, W / 2, H * 0.28 + 34);

      ctx.restore();

      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  const handleStartGame = (e) => {
    if (e) e.stopPropagation();
    getAudioContext();
    onFinish();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1115] text-[#EDE6D6] overflow-hidden select-none"
    >
      {/* Main Vector Animation Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* ABSOLUTE FIXED OVERLAY AT BOTTOM — Mandatory Click Button */}
      {isReady && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-xs px-4 text-center">
          <button
            onClick={handleStartGame}
            className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-[#E4C98A] via-[#C9A15A] to-[#A0782E] text-[#0F1115] font-extrabold text-xl tracking-wider shadow-2xl shadow-[#C9A15A]/60 hover:brightness-110 active:scale-95 transition-all animate-phase-entry animate-bounce"
          >
            ابدأ اللعبة ←
          </button>
        </div>
      )}
    </div>
  );
}
