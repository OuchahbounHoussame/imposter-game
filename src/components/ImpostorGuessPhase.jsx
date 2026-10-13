import React from "react";
import { COLORS, DISPLAY_FONT } from "./constants";
import GoldButton from "./GoldButton";
import { playSuccess, playFail } from "./sound";

export default function ImpostorGuessPhase({
  impostorIndex,
  playerLabel,
  guessOptions,
  guessPicked,
  pickGuess,
  word,
  setPhase,
}) {
  const handlePick = (w) => {
    if (guessPicked) return;
    if (w === word) {
      playSuccess();
    } else {
      playFail();
    }
    pickGuess(w);
  };

  return (
    <div
      className="animate-phase-entry"
      style={{
        background: COLORS.panel,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 14,
        padding: "20px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        maxHeight: "80vh",
        overflowY: "auto",
      }}
    >
      <div>
        <div style={{ color: COLORS.redStamp, fontFamily: DISPLAY_FONT, fontSize: 20, fontWeight: 700 }}>
          دور الغريب: {playerLabel(impostorIndex)}
        </div>
        <div style={{ color: COLORS.muted, fontSize: 13 }}>
          إلا خمّن الكلمة الصحيحة، كيربح نقطة
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {guessOptions.map((w) => {
          const isPicked = guessPicked === w;
          const isCorrect = w === word;
          let borderColor = COLORS.hairline;
          let textColor = COLORS.cream;
          if (guessPicked) {
            if (isCorrect) { borderColor = COLORS.greenStamp; textColor = COLORS.greenStamp; }
            else if (isPicked) { borderColor = COLORS.redStamp; textColor = COLORS.redStamp; }
          }
          return (
            <button
              key={w}
              onClick={() => handlePick(w)}
              disabled={!!guessPicked}
              className="btn-interactive"
              style={{
                background: COLORS.panelSoft,
                border: `1px solid ${borderColor}`,
                color: textColor,
                borderRadius: 8,
                padding: "16px 8px",
                fontSize: 14,
                fontWeight: 600,
                cursor: guessPicked ? "default" : "pointer",
                boxShadow: isPicked ? (isCorrect ? "0 0 12px rgba(92, 139, 92, 0.4)" : "0 0 12px rgba(166, 75, 75, 0.4)") : "none",
              }}
            >
              {w}
            </button>
          );
        })}
      </div>

      {guessPicked && (
        <div className="flex flex-col gap-3 animate-phase-entry">
          <div style={{ color: guessPicked === word ? COLORS.greenStamp : COLORS.redStamp, fontSize: 15, fontWeight: 700 }}>
            {guessPicked === word ? "صحيح! ربحتي نقطة 🎯" : `غالط، الكلمة كانت: ${word}`}
          </div>
          <GoldButton onClick={() => setPhase("final")}>شوف الترتيب</GoldButton>
        </div>
      )}
    </div>
  );
}
