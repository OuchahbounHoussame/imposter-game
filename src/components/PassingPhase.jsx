import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Lock } from "lucide-react";
import { AVATAR_COLORS, COLORS, DISPLAY_FONT } from "./constants";
import DossierBG from "./DossierBG";
import GoldButton from "./GoldButton";
import { playCardFlip, playSweepTick } from "./sound";

// Compute clean responsive grid offsets (px relative to stage center) & scale for 3..8 cards
function getGridLayout(count) {
  const cols = count <= 4 ? 2 : count <= 6 ? 2 : 2;
  const rows = Math.ceil(count / cols);
  // Card base size is 280x374
  const scale = count <= 4 ? 0.44 : count <= 6 ? 0.36 : 0.295;
  const cardW = 280 * scale;
  const cardH = 374 * scale;
  const gapX = count <= 4 ? 18 : 14;
  const gapY = count <= 4 ? 16 : count <= 6 ? 12 : 9;

  const totalH = rows * cardH + (rows - 1) * gapY;

  return Array.from({ length: count }).map((_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const isLastRow = row === rows - 1;
    const itemsInRow = isLastRow && count % cols !== 0 ? count % cols : cols;
    const rowW = itemsInRow * cardW + (itemsInRow - 1) * gapX;

    // RTL ordering: col 0 on the right, col 1 on the left
    const xFromLeft = (itemsInRow - 1 - col) * (cardW + gapX) + cardW / 2 - rowW / 2;
    const yFromTop = row * (cardH + gapY) + cardH / 2 - totalH / 2;

    return { x: xFromLeft, y: yFromTop, scale };
  });
}

export default function PassingPhase({
  current,
  playerCount,
  playerLabel,
  flipped,
  advancing,
  handleReveal,
  handleNext,
  impostorIndex,
  catUsed,
  word,
}) {
  // stage: "shuffle1" | "shuffle2" | "shuffle3" | "grid" | "zoomed"
  const [stage, setStage] = useState("shuffle1");
  const timersRef = useRef([]);
  const hasShuffledRef = useRef(false);

  const gridPositions = useMemo(() => getGridLayout(playerCount), [playerCount]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  // Run smooth Shuffle -> Grid -> Zoom on first entry, and brief Grid -> Zoom on subsequent players
  useEffect(() => {
    clearTimers();

    if (!hasShuffledRef.current) {
      hasShuffledRef.current = true;
      setStage("shuffle1");
      playSweepTick(0.95);

      const t1 = setTimeout(() => {
        setStage("shuffle2");
        playSweepTick(1.08);
      }, 280);

      const t2 = setTimeout(() => {
        setStage("shuffle3");
        playSweepTick(0.92);
      }, 560);

      const t3 = setTimeout(() => {
        setStage("grid");
        // Play crisp one-by-one card dealing sounds as each card flies to its table spot
        for (let k = 0; k < playerCount; k++) {
          const tTick = setTimeout(() => {
            playSweepTick(0.92 + (k % 4) * 0.07);
          }, k * 115);
          timersRef.current.push(tTick);
        }
      }, 840);

      const dealDuration = playerCount * 115 + 560;
      const t4 = setTimeout(() => {
        setStage("zoomed");
        playCardFlip();
      }, 840 + dealDuration);

      timersRef.current = [t1, t2, t3, t4];
    } else {
      // Smoothly show the grid briefly, then zoom into the next player's card
      setStage("grid");
      const tZoom = setTimeout(() => {
        setStage("zoomed");
        playSweepTick(1.05);
      }, 460);
      timersRef.current = [tZoom];
    }

    return () => clearTimers();
  }, [current, playerCount]);

  const isInteractive = stage === "zoomed" && !advancing;

  const onCardClick = (idx) => {
    if (idx !== current) return;
    if (isInteractive && !flipped) {
      playCardFlip();
      handleReveal();
    }
  };

  const getCardTransform = (i) => {
    if (stage === "shuffle1") {
      const dir = i % 2 === 0 ? -1 : 1;
      const offset = (i - (playerCount - 1) / 2) * 3;
      return {
        transform: `translate3d(${dir * 42}px, ${offset}px, 0) scale(0.42) rotate(${dir * 7}deg)`,
        opacity: 1,
        zIndex: i + 1,
      };
    }
    if (stage === "shuffle2") {
      const dir = i % 2 === 0 ? 1 : -1;
      const offset = (i - (playerCount - 1) / 2) * 2;
      return {
        transform: `translate3d(${dir * 34}px, ${offset}px, 0) scale(0.42) rotate(${dir * 6}deg)`,
        opacity: 1,
        zIndex: playerCount - i,
      };
    }
    if (stage === "shuffle3") {
      return {
        transform: `translate3d(0px, ${(i - (playerCount - 1) / 2) * 1.5}px, 0) scale(0.44) rotate(0deg)`,
        opacity: 1,
        zIndex: i + 1,
      };
    }

    const pos = gridPositions[i] || { x: 0, y: 0, scale: 0.36 };

    if (stage === "grid") {
      const isDone = i < current;
      const tilt = ((i % 3) - 1) * 2.4; // subtle natural playing-card tilt on the table
      return {
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pos.scale}) rotate(${tilt}deg)`,
        opacity: isDone ? 0.42 : 1,
        zIndex: i === current ? 20 : i + 1,
      };
    }

    // stage === "zoomed"
    if (i === current) {
      return {
        transform: "translate3d(0px, 0px, 0) scale(1) rotate(0deg)",
        opacity: 1,
        zIndex: 30,
      };
    }
    return {
      transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pos.scale * 0.88}) rotate(0deg)`,
      opacity: 0,
      zIndex: 1,
    };
  };

  const headerTitle =
    stage === "shuffle1" || stage === "shuffle2" || stage === "shuffle3"
      ? "جاري خلط البطاقات..."
      : stage === "grid"
      ? "توزيع الملفات السرية..."
      : `الدور على: ${playerLabel(current)}`;

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* Top Player Counter & Status */}
      <div
        style={{
          color: COLORS.muted,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1,
          marginBottom: 6,
          padding: "3px 12px",
          borderRadius: 999,
          background: COLORS.panelSoft,
          border: `1px solid ${COLORS.hairline}`,
        }}
      >
        {current + 1} / {playerCount}
      </div>
      <div
        style={{
          color: COLORS.goldSoft,
          fontSize: 20,
          marginBottom: 14,
          fontWeight: 700,
          textAlign: "center",
          minHeight: 30,
          transition: "opacity 0.25s ease",
        }}
      >
        {headerTitle}
      </div>

      {/* Unified GPU-accelerated Card Stage (Shuffle -> Grid -> Zoom -> 3D Flip) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 340,
          height: 396,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1200,
        }}
      >
        {Array.from({ length: playerCount }).map((_, i) => {
          const isActive = i === current;
          const isDone = i < current;
          const isCardFlipped = isActive && flipped && stage === "zoomed";
          const avatarColor = AVATAR_COLORS[i % AVATAR_COLORS.length];
          const label = playerLabel(i);
          const initial = label.trim() ? label.trim()[0] : String(i + 1);
          const { transform, opacity, zIndex } = getCardTransform(i);

          return (
            <div
              key={i}
              onClick={() => onCardClick(i)}
              style={{
                position: "absolute",
                width: 280,
                height: 374,
                transform,
                opacity,
                zIndex,
                pointerEvents: isActive && isInteractive ? "auto" : "none",
                cursor: isActive && isInteractive && !flipped ? "pointer" : "default",
                transition:
                  stage.startsWith("shuffle")
                    ? "transform 0.26s cubic-bezier(0.34, 1.35, 0.64, 1), opacity 0.25s ease"
                    : stage === "grid"
                    ? "transform 0.48s cubic-bezier(0.2, 0.9, 0.25, 1), opacity 0.3s ease"
                    : "transform 0.56s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease",
                transitionDelay: stage === "grid" && current === 0 ? `${i * 115}ms` : "0ms",
                willChange: "transform, opacity",
                perspective: 1200,
                filter:
                  stage === "zoomed" && isActive
                    ? "drop-shadow(0 18px 34px rgba(0, 0, 0, 0.42))"
                    : "drop-shadow(0 8px 18px rgba(0, 0, 0, 0.32))",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  position: "relative",
                  transformStyle: "preserve-3d",
                  transition: "transform 0.6s cubic-bezier(.4,.2,.2,1)",
                  transform: isCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* ── FRONT FACE (Closed Confidential Dossier) ── */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    background: COLORS.panel,
                    border: `2px solid ${
                      stage === "grid" && isActive
                        ? COLORS.gold
                        : isDone
                        ? COLORS.hairline
                        : "rgba(201, 161, 90, 0.45)"
                    }`,
                    borderRadius: 18,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    transform: "rotateY(0deg)",
                    padding: 18,
                  }}
                >
                  <DossierBG />

                  {/* Classic playing-card inner ornamental frame */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 10,
                      borderRadius: 12,
                      border: "1px solid rgba(201, 161, 90, 0.28)",
                      pointerEvents: "none",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: 15,
                      right: 17,
                      color: COLORS.gold,
                      fontSize: 12,
                      opacity: 0.65,
                      pointerEvents: "none",
                    }}
                  >
                    ◆
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      bottom: 15,
                      left: 17,
                      color: COLORS.gold,
                      fontSize: 12,
                      opacity: 0.65,
                      pointerEvents: "none",
                    }}
                  >
                    ◆
                  </span>

                  {/* Player badge on top of card */}
                  <div
                    style={{
                      position: "absolute",
                      top: 16,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "5px 12px",
                      borderRadius: 999,
                      background: COLORS.panelSoft,
                      border: `1px solid ${COLORS.hairline}`,
                    }}
                  >
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: `${avatarColor}28`,
                        border: `1.5px solid ${avatarColor}`,
                        color: avatarColor,
                        fontSize: 11,
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isDone ? <Check size={12} /> : initial}
                    </span>
                    <span style={{ color: COLORS.cream, fontSize: 14, fontWeight: 700 }}>{label}</span>
                  </div>

                  {/* Secret Seal */}
                  <div
                    style={{
                      border: `2px solid ${COLORS.gold}`,
                      borderRadius: "50%",
                      width: 98,
                      height: 98,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      color: COLORS.gold,
                      fontFamily: DISPLAY_FONT,
                      fontSize: 20,
                      fontWeight: 700,
                      boxShadow: "0 0 20px rgba(201, 161, 90, 0.22)",
                    }}
                  >
                    <Lock size={18} />
                    <span>سري</span>
                  </div>

                  <div
                    style={{
                      color: COLORS.muted,
                      fontSize: 13.5,
                      fontWeight: 600,
                      marginTop: 22,
                      opacity: stage === "zoomed" ? 1 : 0.7,
                    }}
                  >
                    {isDone ? "تم الكشف" : "اضغط لكشف الملف"}
                  </div>
                </div>

                {/* ── BACK FACE (Revealed Role / Secret Word — rendered only for active card) ── */}
                {isActive && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                      background: COLORS.panelSoft,
                      border: `2px solid ${current === impostorIndex ? COLORS.redStamp : COLORS.gold}`,
                      borderRadius: 18,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "20px",
                      overflow: "hidden",
                    }}
                  >
                    <DossierBG />
                    {current === impostorIndex ? (
                      <>
                        <div
                          className="animate-stamp-in"
                          style={{
                            color: COLORS.redStamp,
                            border: `3px solid ${COLORS.redStamp}`,
                            borderRadius: 12,
                            padding: "8px 18px",
                            fontFamily: DISPLAY_FONT,
                            fontSize: "1.8rem",
                            fontWeight: 700,
                            transform: "rotate(-6deg)",
                            letterSpacing: 1,
                            textAlign: "center",
                            boxShadow: "0 0 22px rgba(166, 75, 75, 0.45)",
                          }}
                        >
                          أنت الغريب
                        </div>
                        <div
                          style={{
                            color: COLORS.muted,
                            fontSize: 13,
                            marginTop: 24,
                            textAlign: "center",
                            lineHeight: 1.6,
                          }}
                        >
                          ما تعرفش الكلمة. حاول تفهم من كلام الآخرين
                          <br />
                          وما تكشفش روحك! إلا طلعو بيك، غادي تقدر تخمن الكلمة وتربح نقطة.
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ color: COLORS.muted, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
                          الفئة: {catUsed}
                        </div>
                        <div
                          style={{
                            color: COLORS.goldSoft,
                            fontFamily: DISPLAY_FONT,
                            fontSize: "2.2rem",
                            fontWeight: 700,
                            border: `2px solid ${COLORS.gold}`,
                            borderRadius: 12,
                            padding: "10px 20px",
                            boxShadow: "0 0 18px rgba(201, 161, 90, 0.25)",
                          }}
                        >
                          {word}
                        </div>
                        <div
                          style={{
                            color: COLORS.muted,
                            fontSize: 13,
                            marginTop: 24,
                            textAlign: "center",
                            lineHeight: 1.5,
                          }}
                        >
                          واحد من المجموعة &laquo;الغريب&raquo; وما كيعرفهاش
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reserved Action Button Slot (zero vertical jump when card flips) */}
      <div
        style={{
          marginTop: 18,
          minHeight: 52,
          width: "100%",
          maxWidth: 280,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: flipped && stage === "zoomed" ? 1 : 0,
          pointerEvents: flipped && stage === "zoomed" ? "auto" : "none",
          transition: "opacity 0.25s ease",
        }}
      >
        <GoldButton onClick={handleNext} style={{ width: "100%", padding: "12px 24px" }}>
          {current + 1 < playerCount ? "خبّي وسلّم للي بعدك" : "الكل شاف ملفو"}
        </GoldButton>
      </div>
    </div>
  );
}
