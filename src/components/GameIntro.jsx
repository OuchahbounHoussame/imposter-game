import React, { useEffect, useMemo, useRef, useState } from "react";
import { Flashlight, ArrowLeft } from "lucide-react";
import { AVATAR_COLORS, BODY_FONT, COLORS, DISPLAY_FONT } from "./constants";
import GoldButton from "./GoldButton";
import { playClick, playStampSlam, playSweepTick } from "./sound";

const DEFAULT_SUSPECTS = ["الحاج", "مول الطاكسي", "المعلم", "الشاف", "مول الحانوت"];

/**
 * GameIntro — "طابور المشتبه فيهم" (Suspect Lineup)
 * - Dark interrogation table with suspect cards (names + avatar colors)
 * - Flashlight sweeps card-to-card (fast -> slow) with "تك تك" ticks
 * - Flashlight stops DEAD CENTER (never on a player!) -> blackout
 * - Mascot silhouette emerges in the center with glowing red eyes
 * - Red stamp "الغريب وسطكم" slams down with shake + haptic
 * - "ابدأ اللعبة" button appears (or auto-advances in short round mode)
 * - Tap anywhere to skip instantly
 */
export default function GameIntro({
  onFinish,
  players = [],
  shortMode = false,
  autoAdvance = false,
}) {
  const suspects = useMemo(() => {
    const list =
      players && players.length >= 3
        ? players
        : DEFAULT_SUSPECTS.map((name, i) => ({
            name,
            color: AVATAR_COLORS[i % AVATAR_COLORS.length],
          }));
    return list.slice(0, 8);
  }, [players]);

  const splitIdx = Math.ceil(suspects.length / 2);
  const topRow = suspects.slice(0, splitIdx);
  const bottomRow = suspects.slice(splitIdx);

  // stage: "sweep" | "center" | "blackout" | "reveal" | "stamp" | "ready" | "fadeout"
  const [stage, setStage] = useState("sweep");
  const [litIndex, setLitIndex] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const timersRef = useRef([]);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    clearAllTimers();
    const total = suspects.length;

    // ── ROUND MODE (Setup -> First Card): smooth sweep only, NO logo/stamp, silky fade-out into first card ──
    if (shortMode) {
      const roundDelays = [150, 175, 200, 230, 265]; // smooth, unhurried sweep (~1.02s)
      let elapsed = 80;
      roundDelays.forEach((stepDelay, step) => {
        const idx = step % total;
        const t = setTimeout(() => {
          setStage("sweep");
          setLitIndex(idx);
          playSweepTick(0.95 + (step % 3) * 0.08);
        }, elapsed);
        timersRef.current.push(t);
        elapsed += stepDelay;
      });

      // Pause gently in the dead center (never on a player!)
      const tCenter = setTimeout(() => {
        setLitIndex(-1);
        setStage("center");
        playSweepTick(0.75);
      }, elapsed);
      timersRef.current.push(tCenter);
      elapsed += 240;

      // Smooth fade-out revealing the first card already rendered underneath (zero décalage!)
      const tFade = setTimeout(() => {
        setFadingOut(true);
      }, elapsed);
      timersRef.current.push(tFade);
      elapsed += 450;

      const tDone = setTimeout(() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinishRef.current();
        }
      }, elapsed);
      timersRef.current.push(tDone);

      return () => clearAllTimers();
    }

    // ── LAUNCH MODE (First App Open): full Suspect Lineup -> mascot + red eyes -> stamp -> CTA ──
    const delays = [125, 130, 135, 145, 155, 170, 185, 205, 230, 260, 295, 340]; // 12 lively sweeps (~2.38s)

    let elapsed = 160;
    delays.forEach((stepDelay, step) => {
      const idx = step % total;
      const t = setTimeout(() => {
        setStage("sweep");
        setLitIndex(idx);
        playSweepTick(0.95 + (step % 3) * 0.08);
      }, elapsed);
      timersRef.current.push(t);
      elapsed += stepDelay;
    });

    // Stop flashlight DEAD CENTER (never on a player!)
    const tCenter = setTimeout(() => {
      setLitIndex(-1);
      setStage("center");
      playSweepTick(0.75);
    }, elapsed);
    timersRef.current.push(tCenter);
    elapsed += 240;

    // Lights snap OFF (brief blackout)
    const tBlackout = setTimeout(() => {
      setStage("blackout");
    }, elapsed);
    timersRef.current.push(tBlackout);
    elapsed += 160;

    // Mascot logo slams in fast, followed immediately by "الغريب وسطكم"
    const tReveal = setTimeout(() => {
      setStage("reveal");
    }, elapsed);
    timersRef.current.push(tReveal);
    elapsed += 150;

    // Red stamp "الغريب وسطكم" slams down with shake + bass + haptic
    const tStamp = setTimeout(() => {
      setStage("stamp");
      setShaking(true);
      playStampSlam();
      const tStopShake = setTimeout(() => setShaking(false), 550);
      timersRef.current.push(tStopShake);
    }, elapsed);
    timersRef.current.push(tStamp);
    elapsed += 300;

    // Ready state (show button)
    const tReady = setTimeout(() => {
      setStage("ready");
      if (autoAdvance && !finishedRef.current) {
        finishedRef.current = true;
        onFinishRef.current();
      }
    }, elapsed);
    timersRef.current.push(tReady);

    return () => clearAllTimers();
  }, [suspects.length, shortMode, autoAdvance]);

  const handleSkipOrTap = () => {
    if (autoAdvance) {
      if (!finishedRef.current && !fadingOut) {
        clearAllTimers();
        playClick();
        setFadingOut(true);
        const t = setTimeout(() => {
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinishRef.current();
          }
        }, 280);
        timersRef.current.push(t);
      }
      return;
    }

    if (stage !== "ready") {
      clearAllTimers();
      setLitIndex(-1);
      setStage("ready");
      setShaking(true);
      playStampSlam();
      setTimeout(() => setShaking(false), 450);
    }
  };

  const handleStartClick = (e) => {
    e.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    playClick();
    onFinish();
  };

  const isDarkPhase = stage === "blackout" || stage === "reveal" || stage === "stamp" || stage === "ready";
  const showMascot = stage === "reveal" || stage === "stamp" || stage === "ready";
  const showStamp = stage === "stamp" || stage === "ready";
  const showStartBtn = !autoAdvance && stage === "ready";

  const renderCard = (suspect, globalIdx) => {
    const isLit = stage === "sweep" && litIndex === globalIdx;
    const initial = suspect.name.trim() ? suspect.name.trim()[0] : String(globalIdx + 1);
    return (
      <div
        key={`${suspect.name}-${globalIdx}`}
        style={{
          position: "relative",
          flex: "1 1 0",
          minWidth: 0,
          maxWidth: 112,
          padding: "10px 6px",
          borderRadius: 12,
          background: isLit
            ? "linear-gradient(180deg, rgba(228,201,138,0.22), rgba(26,29,36,0.96))"
            : "rgba(22, 25, 33, 0.88)",
          border: `1.5px solid ${isLit ? COLORS.gold : "rgba(255,255,255,0.08)"}`,
          boxShadow: isLit
            ? "0 0 24px rgba(228, 201, 138, 0.45), inset 0 0 18px rgba(228, 201, 138, 0.18)"
            : "0 6px 16px rgba(0,0,0,0.45)",
          transform: isLit ? "scale(1.06) translateY(-2px)" : "scale(1)",
          opacity: isDarkPhase ? 0.22 : isLit ? 1 : 0.45,
          filter: isDarkPhase ? "blur(1px)" : "none",
          transition: "all 0.16s ease",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          overflow: "hidden",
        }}
      >
        {/* Subtle dossier top tape line */}
        <div
          style={{
            width: 24,
            height: 2,
            borderRadius: 99,
            background: isLit ? COLORS.goldSoft : "rgba(255,255,255,0.12)",
          }}
        />
        {/* Colored suspect avatar */}
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: `${suspect.color}28`,
            border: `2px solid ${suspect.color}`,
            color: suspect.color,
            fontSize: 14,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: isLit ? `0 0 14px ${suspect.color}88` : "none",
          }}
        >
          {initial}
        </div>
        {/* Suspect name */}
        <div
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            color: isLit ? COLORS.cream : "#B6BCC8",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100%",
          }}
        >
          {suspect.name}
        </div>
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      onClick={handleSkipOrTap}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        fontFamily: BODY_FONT,
        background:
          stage === "blackout"
            ? "#050608"
            : "radial-gradient(circle at 50% 48%, #181B23 0%, #0B0D12 62%, #050608 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding:
          "calc(env(safe-area-inset-top, 0px) + 18px) 16px calc(env(safe-area-inset-bottom, 0px) + 28px)",
        overflow: "hidden",
        userSelect: "none",
        cursor: stage !== "ready" || autoAdvance ? "pointer" : "default",
        opacity: fadingOut ? 0 : 1,
        pointerEvents: fadingOut ? "none" : "auto",
        transition: "background 0.25s ease, opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Subtle interrogation table grid pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(201,161,90,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(201,161,90,0.04) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          pointerEvents: "none",
          opacity: stage === "blackout" ? 0.1 : 0.7,
        }}
      />

      {/* Top status bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
          minHeight: 28,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: COLORS.goldSoft,
            fontSize: 12,
            fontWeight: 700,
            opacity: stage === "blackout" ? 0.2 : 0.9,
          }}
        >
          <Flashlight size={15} style={{ color: COLORS.gold }} />
          <span>طابور المشتبه فيهم</span>
        </div>
        {stage !== "ready" && (
          <span
            style={{
              fontSize: 11.5,
              color: "#CDD3DF",
              opacity: 0.75,
              padding: "3px 10px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            اضغط للتخطي
          </span>
        )}
      </div>

      {/* Main Interrogation Table Stage (shake runs here so fixed backdrop never shifts) */}
      <div
        className={shaking ? "animate-shake" : ""}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          zIndex: 10,
        }}
      >
        {/* Top Row of Suspect Cards */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 10,
          }}
        >
          {topRow.map((s, idx) => renderCard(s, idx))}
        </div>

        {/* ── DEAD-CENTER SPOTLIGHT & MASCOT SILHOUETTE ZONE ── */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 180,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Neutral Center Flashlight Beam (stops here, NOT on any player!) */}
          <div
            style={{
              position: "absolute",
              width: stage === "center" ? 175 : showMascot ? 210 : 120,
              height: stage === "center" ? 175 : showMascot ? 210 : 120,
              borderRadius: "50%",
              background:
                stage === "center"
                  ? "radial-gradient(circle, rgba(228,201,138,0.34) 0%, rgba(201,161,90,0.08) 55%, transparent 72%)"
                  : showMascot
                  ? "radial-gradient(circle, rgba(185,28,28,0.32) 0%, rgba(185,28,28,0.08) 52%, transparent 72%)"
                  : "transparent",
              transition: "all 0.25s ease",
              pointerEvents: "none",
            }}
          />

          {/* Center reticle during flashlight center stop */}
          {stage === "center" && (
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                border: `1.5px dashed ${COLORS.gold}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.goldSoft,
                fontSize: 12,
                fontWeight: 700,
                boxShadow: "0 0 24px rgba(201,161,90,0.35)",
              }}
            >
              ؟
            </div>
          )}

          {/* Mascot Logo + Glowing Red Eyes */}
          {showMascot && (
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div className="animate-logo-slam" style={{ position: "relative", width: 118, height: 118 }}>
                <img
                  src="/logo-mascot.png"
                  alt="الغريب"
                  style={{
                    width: 118,
                    height: 118,
                    borderRadius: 28,
                    display: "block",
                    filter: "brightness(0.68) contrast(1.25) saturate(0.9) drop-shadow(0 0 26px rgba(220,38,38,0.65))",
                    border: "2px solid rgba(220, 38, 38, 0.7)",
                  }}
                />
                {/* Full sinister glowing red eyes traced over the mascot's eye shapes */}
                <svg
                  viewBox="0 0 100 100"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    overflow: "visible",
                  }}
                >
                  <defs>
                    <filter id="evilEyeGlow" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="2.6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <radialGradient id="evilEyeFill" cx="50%" cy="45%" r="60%">
                      <stop offset="0%" stopColor="#FF6B6B" />
                      <stop offset="45%" stopColor="#FF1E1E" />
                      <stop offset="100%" stopColor="#B80000" />
                    </radialGradient>
                  </defs>
                  {/* Left full eye */}
                  <path
                    d="M 32.2 44.6 C 38.2 44.0, 45.5 46.0, 50.8 49.0 C 51.6 54.4, 48.0 57.4, 41.0 57.1 C 34.4 56.8, 31.2 51.6, 32.2 44.6 Z"
                    fill="url(#evilEyeFill)"
                    filter="url(#evilEyeGlow)"
                  />
                  {/* Right full eye */}
                  <path
                    d="M 60.2 47.0 C 63.6 42.0, 68.4 38.4, 72.5 36.8 C 75.0 42.8, 74.0 50.8, 69.0 53.8 C 64.0 56.2, 59.4 52.8, 60.2 47.0 Z"
                    fill="url(#evilEyeFill)"
                    filter="url(#evilEyeGlow)"
                  />
                </svg>
              </div>

              {/* Slammed Red Dossier Stamp */}
              {showStamp && (
                <div
                  className="animate-stamp-in"
                  style={{
                    marginTop: 12,
                    color: "#FF5252",
                    border: "3px solid #D94848",
                    background: "rgba(185, 28, 28, 0.16)",
                    borderRadius: 10,
                    padding: "6px 22px",
                    fontFamily: DISPLAY_FONT,
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.35,
                    letterSpacing: 0.5,
                    boxShadow: "0 0 28px rgba(220, 38, 38, 0.45)",
                    whiteSpace: "nowrap",
                  }}
                >
                  الغريب وسطكم
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Row of Suspect Cards */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 10,
          }}
        >
          {bottomRow.map((s, idx) => renderCard(s, splitIdx + idx))}
        </div>
      </div>

      {/* Bottom CTA Slot (reserved height so layout never jumps) */}
      <div
        style={{
          width: "100%",
          maxWidth: 340,
          minHeight: 54,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
          opacity: showStartBtn ? 1 : 0,
          pointerEvents: showStartBtn ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      >
        <GoldButton
          onClick={handleStartClick}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontSize: 16,
            padding: "13px 24px",
            boxShadow: "0 8px 28px rgba(201, 161, 90, 0.38)",
          }}
        >
          <span>ابدأ اللعبة</span>
          <ArrowLeft size={18} />
        </GoldButton>
      </div>
    </div>
  );
}
