import React, { useState } from "react";
import { COLORS, CAT_NAMES } from "./constants";
import GoldButton from "./GoldButton";
import { playClick } from "./sound";

// Moroccan funny preset names generator pool
const FUNNY_NAMES = [
  "الحاج",
  "مول الطاكسي",
  "المعلم",
  "سكوادرا",
  "الشاف",
  "مول الحانوت",
  "الكابيتان",
  "الجن",
  "البركاني",
  "سيمو",
  "حميد",
  "الزوين",
];

const CAT_ICONS = {
  "عشوائي": "🎲",
  "أكلات مغربية": "🍲",
  "أفلام ومسلسلات": "🎬",
  "ذكريات المدرسة والحومة": "🏫",
  "تطبيقات وسوشيال ميديا": "📱",
  "حيوانات": "🦁",
  "رياضة": "⚽",
  "مهن": "👨‍🍳",
  "فواكه": "🍎",
  "بلدان": "🇲🇦",
};

export default function SetupPhase({
  playerCount,
  setPlayerCount,
  names,
  setNames,
  category,
  setCategory,
  startGame,
  scores,
  resetScores,
}) {
  const [step, setStep] = useState(1); // Step 1: Characters/Players -> Step 2: Category selection

  const handleResetScores = () => {
    playClick();
    resetScores();
  };

  const generateRandomNames = () => {
    playClick();
    const shuffled = [...FUNNY_NAMES].sort(() => Math.random() - 0.5);
    const newNames = Array.from({ length: playerCount }).map((_, i) => shuffled[i % shuffled.length]);
    setNames(newNames);
  };

  const adjustCount = (delta) => {
    playClick();
    const next = Math.max(3, Math.min(8, playerCount + delta));
    setPlayerCount(next);
  };

  const goToCategoryStep = () => {
    playClick();
    setStep(2);
  };

  const goBackToPlayersStep = () => {
    playClick();
    setStep(1);
  };

  return (
    <div
      style={{
        background: COLORS.panel,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 14,
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        maxHeight: "82vh",
        overflowY: "auto",
      }}
      className="shadow-xl animate-phase-entry"
    >
      {/* Confidential Dossier Top Header */}
      <div className="flex items-center justify-between border-b border-[#33363F] pb-3">
        <div className="flex items-center gap-2">
          {step === 2 && (
            <button
              onClick={goBackToPlayersStep}
              className="btn-interactive text-[#E4C98A] text-sm font-bold ml-1 px-2 py-0.5 rounded bg-[#22262F] border border-[#33363F]"
            >
              ← رجوع
            </button>
          )}
          <span className="text-xl">{step === 1 ? "👥" : "📁"}</span>
          <span style={{ color: COLORS.goldSoft, fontSize: 16, fontWeight: 700 }}>
            {step === 1 ? "إعداد اللاعبين" : "تحديد الفئة"}
          </span>
        </div>
        <span
          style={{
            color: COLORS.redStamp,
            border: `1.5px solid ${COLORS.redStamp}`,
            borderRadius: 6,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 700,
            transform: "rotate(-3deg)",
            letterSpacing: 1,
          }}
        >
          {step === 1 ? "خطوة 1 من 2" : "خطوة 2 من 2"}
        </span>
      </div>

      {/* ── STEP 1: PLAYERS & CHARACTERS SETUP ────────────────────────────── */}
      {step === 1 && (
        <div className="flex flex-col gap-4 animate-phase-entry">
          {/* 1. Player Count Stepper & Quick Pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: COLORS.goldSoft, fontSize: 14, fontWeight: 600 }}>
                عدد اللاعبين: <span style={{ color: COLORS.cream, fontWeight: 700, fontSize: 16 }}>{playerCount}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => adjustCount(-1)}
                  disabled={playerCount <= 3}
                  className="btn-interactive w-8 h-8 rounded-lg bg-[#22262F] border border-[#33363F] text-[#EDE6D6] font-bold disabled:opacity-40"
                >
                  -
                </button>
                <button
                  onClick={() => adjustCount(1)}
                  disabled={playerCount >= 8}
                  className="btn-interactive w-8 h-8 rounded-lg bg-[#22262F] border border-[#33363F] text-[#EDE6D6] font-bold disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick Pills */}
            <div className="flex justify-between gap-1.5">
              {[3, 4, 5, 6, 7, 8].map((num) => {
                const isSelected = playerCount === num;
                return (
                  <button
                    key={num}
                    onClick={() => {
                      playClick();
                      setPlayerCount(num);
                    }}
                    className="btn-interactive flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background: isSelected ? COLORS.gold : COLORS.panelSoft,
                      color: isSelected ? COLORS.ink : COLORS.cream,
                      border: `1px solid ${isSelected ? COLORS.goldSoft : COLORS.hairline}`,
                      boxShadow: isSelected ? "0 0 10px rgba(201, 161, 90, 0.3)" : "none",
                    }}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Player Names & Funny Name Generator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: COLORS.goldSoft, fontSize: 14, fontWeight: 600 }}>أسماء اللاعبين</span>
              <button
                onClick={generateRandomNames}
                className="btn-interactive text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#22262F] border border-[#C9A15A]/40 text-[#E4C98A] flex items-center gap-1"
              >
                <span>🎲</span>
                <span>أسماء مغربية</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {names.map((n, i) => (
                <input
                  key={i}
                  value={n}
                  onChange={(e) => {
                    const arr = [...names];
                    arr[i] = e.target.value;
                    setNames(arr);
                  }}
                  placeholder={`اللاعب ${i + 1}`}
                  style={{
                    background: COLORS.panelSoft,
                    border: `1px solid ${COLORS.hairline}`,
                    color: COLORS.cream,
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 13,
                    textAlign: "right",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Go to Step 2 Button */}
          <GoldButton onClick={goToCategoryStep}>تحديد الفئة ←</GoldButton>
        </div>
      )}

      {/* ── STEP 2: CATEGORY SELECTION & START GAME ───────────────────────── */}
      {step === 2 && (
        <div className="flex flex-col gap-4 animate-phase-entry">
          <div>
            <div style={{ color: COLORS.goldSoft, fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
              اختر فئة الكلمات المطلوبة:
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {["عشوائي", ...CAT_NAMES].map((catName) => {
                const isSelected = category === catName;
                const icon = CAT_ICONS[catName] || "📁";
                return (
                  <button
                    key={catName}
                    onClick={() => {
                      playClick();
                      setCategory(catName);
                    }}
                    className="btn-interactive flex flex-col items-center justify-center p-3 rounded-xl text-center transition-all"
                    style={{
                      background: isSelected ? "rgba(201, 161, 90, 0.2)" : COLORS.panelSoft,
                      border: `1.5px solid ${isSelected ? COLORS.gold : COLORS.hairline}`,
                      color: isSelected ? COLORS.goldSoft : COLORS.cream,
                      boxShadow: isSelected ? "0 0 14px rgba(201, 161, 90, 0.3)" : "none",
                    }}
                  >
                    <span className="text-2xl mb-1">{icon}</span>
                    <span className="text-xs font-semibold">{catName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Launch Game Button */}
          <GoldButton onClick={startGame}>ابدأ اللعبة ←</GoldButton>
        </div>
      )}

      {scores.some((s) => s > 0) && (
        <div className="flex items-center justify-between pt-2 border-t border-[#33363F]" style={{ fontSize: 12, color: COLORS.muted }}>
          <span>عندكم نقط محفوظة من جولة سابقة</span>
          <button
            onClick={handleResetScores}
            className="btn-interactive"
            style={{ color: COLORS.redStamp, background: "transparent", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600 }}
          >
            تصفير النقط
          </button>
        </div>
      )}
    </div>
  );
}
