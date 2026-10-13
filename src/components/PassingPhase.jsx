import React from "react";
import { COLORS, DISPLAY_FONT } from "./constants";
import DossierBG from "./DossierBG";
import GoldButton from "./GoldButton";
import { playCardFlip } from "./sound";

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
  const onCardClick = () => {
    if (!flipped && !advancing) {
      playCardFlip();
      handleReveal();
    }
  };

  return (
    <div className="flex flex-col items-center w-full animate-phase-entry">
      <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 6 }}>
        {current + 1} / {playerCount}
      </div>
      <div style={{ color: COLORS.goldSoft, fontSize: 18, marginBottom: 18, fontWeight: 600 }}>
        الدور على: {playerLabel(current)}
      </div>

      <div
        onClick={onCardClick}
        style={{
          width: "100%",
          maxWidth: 280,
          aspectRatio: "280/380",
          position: "relative",
          cursor: flipped || advancing ? "default" : "pointer",
          perspective: 1200,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            transformStyle: "preserve-3d",
            transition: "transform 0.6s cubic-bezier(.4,.2,.2,1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              background: COLORS.panel,
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              transform: "rotateY(0deg)",
            }}
          >
            <DossierBG />
            <div
              style={{
                border: `2px solid ${COLORS.gold}`,
                borderRadius: "50%",
                width: "35%",
                aspectRatio: "1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.gold,
                fontFamily: DISPLAY_FONT,
                fontSize: 13,
                textAlign: "center",
                lineHeight: 1.3,
                boxShadow: "0 0 16px rgba(201, 161, 90, 0.2)",
              }}
            >
              سري
            </div>
            <div style={{ color: COLORS.muted, fontSize: 13, marginTop: "8%" }}>اضغط لكشف الملف</div>
          </div>

          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: COLORS.panelSoft,
              border: `1px solid ${current === impostorIndex ? COLORS.redStamp : COLORS.gold}`,
              borderRadius: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "5%",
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
                    borderRadius: 10,
                    padding: "8px 16px",
                    fontFamily: DISPLAY_FONT,
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    transform: "rotate(-6deg)",
                    letterSpacing: 2,
                    textAlign: "center",
                    boxShadow: "0 0 20px rgba(166, 75, 75, 0.4)",
                  }}
                >
                  أنت الغريب
                </div>
                <div style={{ color: COLORS.muted, fontSize: 13, marginTop: "10%", textAlign: "center" }}>
                  ما تعرفش الكلمة. حاول تفهم من كلام الآخرين
                  <br />
                  وما تكشفش روحك! إلا طلعو بيك، غادي تقدر تخمن الكلمة وتربح نقطة.
                </div>
              </>
            ) : (
              <>
                <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: "4%" }}>الفئة: {catUsed}</div>
                <div
                  style={{
                    color: COLORS.goldSoft,
                    fontFamily: DISPLAY_FONT,
                    fontSize: "2rem",
                    fontWeight: 700,
                    border: `2px solid ${COLORS.gold}`,
                    borderRadius: 10,
                    padding: "8px 16px",
                    boxShadow: "0 0 16px rgba(201, 161, 90, 0.2)",
                  }}
                >
                  {word}
                </div>
                <div style={{ color: COLORS.muted, fontSize: 12, marginTop: "10%", textAlign: "center" }}>
                  واحد من المجموعة "الغريب" ولا يعرفهاش
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {flipped && (
        <GoldButton onClick={handleNext} style={{ marginTop: 24, width: "auto", padding: "10px 28px" }}>
          {current + 1 < playerCount ? "خبّي وسلّم للي بعدك" : "الكل شاف ملفو"}
        </GoldButton>
      )}
    </div>
  );
}
