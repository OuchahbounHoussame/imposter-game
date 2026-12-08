import React, { useEffect } from "react";
import {
  Timer,
  Search,
  Play,
  Pause,
  RotateCcw,
  Lightbulb,
  MessageCircle,
  EyeOff,
  Vote,
  Zap,
  Clock,
  Hourglass,
  Infinity as InfinityIcon,
} from "lucide-react";
import { COLORS, DISPLAY_FONT } from "./constants";
import GoldButton from "./GoldButton";
import { playClick, playSelect, playTimerWarning, playTimerEnd } from "./sound";

export default function DiscussPhase({
  seconds,
  setSeconds,
  running,
  setRunning,
  fmtTime,
  goToVoting,
  timerDuration = 0,
  setTimerDuration,
}) {
  const hasTimer = timerDuration > 0;

  // Sound cues: subtle warning during last 5 seconds, finish gong at 0
  useEffect(() => {
    if (running && seconds > 0 && seconds <= 5) {
      playTimerWarning();
    } else if (running && seconds === 0) {
      playTimerEnd();
    }
  }, [seconds, running]);

  const toggleTimer = () => {
    playClick();
    setRunning((r) => !r);
  };

  const resetTimer = () => {
    playClick();
    setRunning(false);
    setSeconds(timerDuration > 0 ? timerDuration : 180);
  };

  const addTime = (addSec = 30) => {
    playClick();
    setSeconds((s) => s + addSec);
  };

  const activateTimer = (dur) => {
    playClick();
    if (setTimerDuration) setTimerDuration(dur);
    setSeconds(dur);
    setRunning(true);
  };

  const disableTimer = () => {
    playClick();
    setRunning(false);
    if (setTimerDuration) setTimerDuration(0);
  };

  // SVG circular calculations
  const total = timerDuration || 180;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.max(0, Math.min(1, seconds / total)) : 0;
  const strokeDashoffset = circumference * (1 - progress);
  const isUrgent = seconds <= 15 && seconds > 0;
  const isFinished = seconds === 0;

  return (
    <div
      className="animate-phase-entry"
      style={{
        background: COLORS.panel,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 14,
        padding: "24px 20px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
      }}
    >
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <span style={{ color: COLORS.gold, display: "inline-flex" }}>
            {hasTimer ? <Timer size={20} /> : <Search size={20} />}
          </span>
          <span style={{ color: COLORS.goldSoft, fontSize: 18, fontWeight: 700 }}>
            {hasTimer ? "وقت النقاش والتفكير" : "وقت النقاش المفتوح"}
          </span>
        </div>
        <div style={{ color: COLORS.muted, fontSize: 12 }}>
          {hasTimer
            ? "تناقشوا قبل ما يسالي الوقت، أو كليكيو على التصويت وقتما ساليتو"
            : "تناقشوا وسولوا بعضياتكم باش تفرشوا الإمبوستر. النقاش مفتوح بلا وقت محدد!"}
        </div>
      </div>

      {/* ── Mode 1: Active Circular Timer ─────────────────────────── */}
      {hasTimer ? (
        <div className="flex flex-col items-center gap-4 py-1">
          {/* Circular SVG Ring */}
          <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
            <svg width="160" height="160" viewBox="0 0 160 160" className="drop-shadow-md">
              {/* Background Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="8"
              />
              {/* Progress Ring */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={isFinished || isUrgent ? COLORS.redStamp : COLORS.gold}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{
                  transform: "rotate(-90deg)",
                  transformOrigin: "50% 50%",
                  transition: "stroke-dashoffset 0.6s linear, stroke 0.3s ease",
                  filter: isUrgent
                    ? "drop-shadow(0 0 8px rgba(185, 28, 28, 0.6))"
                    : "drop-shadow(0 0 6px rgba(201, 161, 90, 0.4))",
                }}
              />
            </svg>

            {/* Digits & Status Inside Circle */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
              style={{ direction: "ltr" }}
            >
              <span
                style={{
                  fontFamily: DISPLAY_FONT,
                  fontSize: "2.3rem",
                  fontWeight: 700,
                  color: isFinished ? COLORS.redStamp : isUrgent ? "#FF6B6B" : COLORS.gold,
                  letterSpacing: 1,
                  textShadow: isFinished
                    ? "0 0 16px rgba(185, 28, 28, 0.6)"
                    : "0 0 16px rgba(201, 161, 90, 0.4)",
                }}
              >
                {fmtTime(seconds)}
              </span>
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-full mt-1"
                style={{
                  background: isFinished
                    ? "rgba(185, 28, 28, 0.2)"
                    : running
                    ? "rgba(201, 161, 90, 0.15)"
                    : "rgba(255, 255, 255, 0.08)",
                  color: isFinished
                    ? COLORS.redStamp
                    : running
                    ? COLORS.goldSoft
                    : COLORS.muted,
                  border: `1px solid ${
                    isFinished
                      ? "rgba(185, 28, 28, 0.4)"
                      : running
                      ? "rgba(201, 161, 90, 0.3)"
                      : "rgba(255, 255, 255, 0.1)"
                  }`,
                }}
              >
                {isFinished
                  ? "سلا الوقت!"
                  : running
                  ? "جاري النقاش"
                  : "موقّف مؤقتاً"}
              </span>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-center gap-2 w-full max-w-xs">
            <button
              type="button"
              onClick={toggleTimer}
              className="btn-interactive flex items-center justify-center gap-1.5 flex-1"
              style={{
                background: running ? COLORS.panelSoft : "rgba(201, 161, 90, 0.15)",
                border: `1px solid ${COLORS.gold}`,
                color: COLORS.goldSoft,
                borderRadius: 10,
                padding: "10px 14px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              <span>{running ? "إيقاف" : "استئناف"}</span>
            </button>
            <button
              type="button"
              onClick={() => addTime(30)}
              className="btn-interactive flex items-center justify-center gap-1"
              style={{
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                color: COLORS.cream,
                borderRadius: 10,
                padding: "10px 14px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Clock size={14} />
              <span>+30ث</span>
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="btn-interactive flex items-center justify-center"
              style={{
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                color: COLORS.muted,
                borderRadius: 10,
                padding: "10px 12px",
                cursor: "pointer",
              }}
              title="إعادة التايمر"
              aria-label="إعادة التايمر"
            >
              <RotateCcw size={15} />
            </button>
          </div>

          {/* Switch to open discussion */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={disableTimer}
              className="btn-interactive text-xs inline-flex items-center gap-1.5 underline"
              style={{ color: COLORS.muted, background: "transparent", border: "none", cursor: "pointer" }}
            >
              <InfinityIcon size={14} />
              <span>إلغاء التايمر والمتابعة بنقاش مفتوح</span>
            </button>
          </div>
        </div>
      ) : (
        /* ── Mode 2: Open Discussion (No Timer) ─────────────────── */
        <div className="flex flex-col items-center gap-4 py-2">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              background: "radial-gradient(circle, rgba(201, 161, 90, 0.22) 0%, rgba(26, 29, 36, 0.85) 100%)",
              border: `1px solid ${COLORS.gold}`,
              color: COLORS.goldSoft,
            }}
          >
            <Search size={30} />
          </div>

          <div
            style={{
              background: COLORS.panelSoft,
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 12,
              padding: "14px",
              width: "100%",
              textAlign: "right",
            }}
          >
            <div
              className="flex items-center gap-1.5 mb-2"
              style={{ color: COLORS.goldSoft, fontSize: 13, fontWeight: 700 }}
            >
              <Lightbulb size={15} style={{ color: COLORS.gold }} />
              <span>نصائح التحقيق:</span>
            </div>
            <ul className="text-xs space-y-2.5" style={{ color: COLORS.cream, listStyle: "none", padding: 0, margin: 0 }}>
              <li className="flex items-start gap-2">
                <MessageCircle size={15} className="shrink-0 mt-0.5" style={{ color: COLORS.goldSoft }} />
                <span>كل لاعب يوصف الكلمة بتلميح ذكي بلا ما يفضحها للإمبوستر.</span>
              </li>
              <li className="flex items-start gap-2">
                <EyeOff size={15} className="shrink-0 mt-0.5" style={{ color: COLORS.goldSoft }} />
                <span>الإمبوستر ما عندوش الكلمة، غادي يحاول يركب على هضرتكم ويسلك راسو!</span>
              </li>
              <li className="flex items-start gap-2">
                <Vote size={15} className="shrink-0 mt-0.5" style={{ color: COLORS.goldSoft }} />
                <span>فاش تشكّو فـ شي حد وتساليو الهضرة، كليكيو لتحت باش تبداو التصويت.</span>
              </li>
            </ul>
          </div>

          {/* Quick on-the-fly timer activation */}
          <div className="flex items-center justify-center flex-wrap gap-2 pt-1">
            <span className="text-xs" style={{ color: COLORS.muted }}>بغيتو تبداو تايمر؟</span>
            {[
              { label: "1د", sec: 60, icon: Zap },
              { label: "2د", sec: 120, icon: Clock },
              { label: "3د", sec: 180, icon: Hourglass },
            ].map(({ label, sec, icon: IconComp }) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  playSelect();
                  activateTimer(sec);
                }}
                className="btn-interactive text-xs px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1"
                style={{
                  background: COLORS.panelSoft,
                  border: `1px solid ${COLORS.hairline}`,
                  color: COLORS.goldSoft,
                  cursor: "pointer",
                }}
              >
                <IconComp size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Primary Action Button: Proceed to Voting */}
      <GoldButton
        onClick={() => {
          playClick();
          goToVoting();
        }}
        style={{
          background: `linear-gradient(180deg, ${COLORS.redStamp}, #7e3939)`,
          color: "#FFFFFF",
          boxShadow: "0 4px 14px rgba(185, 28, 28, 0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <Vote size={17} />
        <span>سالينا النقاش، بداو التصويت</span>
      </GoldButton>
    </div>
  );
}
