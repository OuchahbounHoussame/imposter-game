import React, { useState } from "react";
import {
  Users,
  FolderOpen,
  Dices,
  ArrowRight,
  ArrowLeft,
  Shuffle,
  UtensilsCrossed,
  Clapperboard,
  GraduationCap,
  Smartphone,
  PawPrint,
  Trophy,
  Briefcase,
  Apple,
  Globe,
  Timer,
  Infinity as InfinityIcon,
  Zap,
  Clock,
  Hourglass,
  RotateCcw,
} from "lucide-react";
import { COLORS, CAT_NAMES, AVATAR_COLORS } from "./constants";
import GoldButton from "./GoldButton";
import { playClick, playSelect } from "./sound";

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
  "عشوائي": Shuffle,
  "أكلات مغربية": UtensilsCrossed,
  "أفلام ومسلسلات": Clapperboard,
  "ذكريات المدرسة والحومة": GraduationCap,
  "تطبيقات وسوشيال ميديا": Smartphone,
  "حيوانات": PawPrint,
  "رياضة": Trophy,
  "مهن": Briefcase,
  "فواكه": Apple,
  "بلدان": Globe,
};

const TIMER_OPTIONS = [
  { label: "بدون تايمر", sub: "مفتوح", sec: 0, icon: InfinityIcon },
  { label: "1 دقيقة", sub: "60 ثانية", sec: 60, icon: Zap },
  { label: "2 دقائق", sub: "120 ثانية", sec: 120, icon: Clock },
  { label: "3 دقائق", sub: "180 ثانية", sec: 180, icon: Hourglass },
];

export default function SetupPhase({
  playerCount,
  setPlayerCount,
  names,
  setNames,
  category,
  setCategory,
  timerDuration = 0,
  setTimerDuration,
  startGame,
  scores,
  resetScores,
}) {
  const [step, setStep] = useState(1);
  const [popKey, setPopKey] = useState({ count: 0, cat: 0, timer: 0 });

  const handleResetScores = () => {
    playClick();
    resetScores();
  };

  const generateRandomNames = () => {
    playSelect();
    const shuffled = [...FUNNY_NAMES].sort(() => Math.random() - 0.5);
    const newNames = Array.from({ length: playerCount }).map((_, i) => shuffled[i % shuffled.length]);
    setNames(newNames);
  };

  const selectPlayerCount = (num) => {
    playSelect();
    setPlayerCount(num);
    setPopKey((k) => ({ ...k, count: k.count + 1 }));
  };

  const selectCategory = (catName) => {
    playSelect();
    setCategory(catName);
    setPopKey((k) => ({ ...k, cat: k.cat + 1 }));
  };

  const selectTimer = (sec) => {
    playSelect();
    if (setTimerDuration) setTimerDuration(sec);
    setPopKey((k) => ({ ...k, timer: k.timer + 1 }));
  };

  const goToCategoryStep = () => {
    playClick();
    setStep(2);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" });
  };

  const goBackToPlayersStep = () => {
    playClick();
    setStep(1);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div
      style={{
        background: COLORS.panel,
        border: `1px solid ${COLORS.hairline}`,
        borderRadius: 16,
        padding: "18px 16px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        width: "100%",
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.28)",
      }}
      className="animate-phase-entry"
    >
      {/* Confidential Dossier Top Header */}
      <div
        className="flex items-center justify-between pb-3"
        style={{ borderBottom: `1px solid ${COLORS.hairline}` }}
      >
        <div className="flex items-center gap-2">
          {step === 2 && (
            <button
              type="button"
              onClick={goBackToPlayersStep}
              className="btn-interactive text-xs font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
              style={{
                color: COLORS.goldSoft,
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                cursor: "pointer",
              }}
            >
              <ArrowRight size={14} />
              <span>رجوع</span>
            </button>
          )}
          <span
            style={{
              color: COLORS.gold,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {step === 1 ? <Users size={19} /> : <FolderOpen size={19} />}
          </span>
          <span style={{ color: COLORS.goldSoft, fontSize: 15, fontWeight: 700 }}>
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
            letterSpacing: 0.5,
            whiteSpace: "nowrap",
          }}
        >
          {step === 1 ? "خطوة 1 من 2" : "خطوة 2 من 2"}
        </span>
      </div>

      {/* ── STEP 1: PLAYERS & CHARACTERS SETUP ────────────────────────────── */}
      {step === 1 && (
        <div className="flex flex-col gap-4 animate-phase-entry">
          {/* 1. Player Count Quick Pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: COLORS.goldSoft, fontSize: 13, fontWeight: 700 }}>
                عدد اللاعبين
              </span>
            </div>

            <div className="flex justify-between gap-1.5">
              {[3, 4, 5, 6, 7, 8].map((num) => {
                const isSelected = playerCount === num;
                return (
                  <button
                    key={`${num}-${isSelected ? popKey.count : 0}`}
                    type="button"
                    onClick={() => selectPlayerCount(num)}
                    className={`btn-interactive flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      isSelected ? "animate-select-pop" : ""
                    }`}
                    style={{
                      background: isSelected ? COLORS.gold : COLORS.panelSoft,
                      color: isSelected ? COLORS.ink : COLORS.cream,
                      border: `1.5px solid ${isSelected ? COLORS.goldSoft : COLORS.hairline}`,
                      boxShadow: isSelected ? "0 0 12px rgba(201, 161, 90, 0.35)" : "none",
                      cursor: "pointer",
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
              <span style={{ color: COLORS.goldSoft, fontSize: 13, fontWeight: 700 }}>أسماء اللاعبين</span>
              <button
                type="button"
                onClick={generateRandomNames}
                className="btn-interactive text-xs font-semibold px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5"
                style={{
                  background: COLORS.panelSoft,
                  border: `1px solid ${COLORS.gold}`,
                  color: COLORS.goldSoft,
                  cursor: "pointer",
                }}
              >
                <Dices size={14} />
                <span>أسماء مغربية</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {names.map((n, i) => {
                const avatarColor = AVATAR_COLORS[i % AVATAR_COLORS.length];
                const trimmed = n.trim();
                const badgeText = trimmed ? trimmed[0] : String(i + 1);
                return (
                  <div
                    key={i}
                    className="player-input-box"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: COLORS.panelSoft,
                      border: `1px solid ${COLORS.hairline}`,
                      borderRadius: 10,
                      padding: "6px 10px 6px 8px",
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        background: `${avatarColor}26`,
                        border: `1.5px solid ${avatarColor}`,
                        color: avatarColor,
                        fontSize: 11,
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {badgeText}
                    </span>
                    <input
                      value={n}
                      onChange={(e) => {
                        const arr = [...names];
                        arr[i] = e.target.value;
                        setNames(arr);
                      }}
                      placeholder={`اللاعب ${i + 1}`}
                      style={{
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        boxShadow: "none",
                        color: COLORS.cream,
                        fontSize: 13,
                        textAlign: "right",
                        width: "100%",
                        minWidth: 0,
                        padding: "3px 0",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Go to Step 2 Button */}
          <GoldButton
            onClick={goToCategoryStep}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <span>تحديد الفئة</span>
            <ArrowLeft size={17} />
          </GoldButton>
        </div>
      )}

      {/* ── STEP 2: CATEGORY SELECTION & START GAME ───────────────────────── */}
      {step === 2 && (
        <div className="flex flex-col gap-3.5 animate-phase-entry">
          <div>
            <div style={{ color: COLORS.goldSoft, fontSize: 13, fontWeight: 700, marginBottom: 8, textAlign: "right" }}>
              اختر فئة الكلمات:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {["عشوائي", ...CAT_NAMES].map((catName) => {
                const isSelected = category === catName;
                const IconComp = CAT_ICONS[catName] || FolderOpen;
                return (
                  <button
                    key={`${catName}-${isSelected ? popKey.cat : 0}`}
                    type="button"
                    onClick={() => selectCategory(catName)}
                    className={`btn-interactive flex items-center gap-2 px-3 py-2.5 rounded-xl text-right transition-all min-w-0 ${
                      isSelected ? "animate-select-pop" : ""
                    }`}
                    style={{
                      background: isSelected ? "rgba(201, 161, 90, 0.2)" : COLORS.panelSoft,
                      border: `1.5px solid ${isSelected ? COLORS.gold : COLORS.hairline}`,
                      color: isSelected ? COLORS.goldSoft : COLORS.cream,
                      boxShadow: isSelected ? "0 0 12px rgba(201, 161, 90, 0.28)" : "none",
                      cursor: "pointer",
                    }}
                  >
                    <IconComp
                      size={17}
                      className="shrink-0"
                      style={{ color: isSelected ? COLORS.gold : COLORS.goldSoft }}
                    />
                    <span className="text-xs font-semibold leading-tight truncate">{catName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Discussion Timer Setting */}
          <div
            style={{
              background: COLORS.panelSoft,
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 12,
              padding: "10px 12px",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Timer size={15} style={{ color: COLORS.gold }} />
                <span style={{ color: COLORS.goldSoft, fontSize: 12, fontWeight: 700 }}>
                  وقت النقاش والتفكير
                </span>
              </div>
              <span
                style={{
                  color: timerDuration === 0 ? COLORS.muted : COLORS.gold,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {timerDuration === 0 ? "مفتوح (بدون تايمر)" : `${Math.floor(timerDuration / 60)} دقيقة`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {TIMER_OPTIONS.map((opt) => {
                const isSelected = timerDuration === opt.sec;
                const IconComp = opt.icon;
                return (
                  <button
                    key={`${opt.sec}-${isSelected ? popKey.timer : 0}`}
                    type="button"
                    onClick={() => selectTimer(opt.sec)}
                    className={`btn-interactive flex items-center justify-between py-2 px-2.5 rounded-lg transition-all min-w-0 ${
                      isSelected ? "animate-select-pop" : ""
                    }`}
                    style={{
                      background: isSelected ? COLORS.gold : COLORS.panel,
                      color: isSelected ? COLORS.ink : COLORS.cream,
                      border: `1px solid ${isSelected ? COLORS.goldSoft : COLORS.hairline}`,
                      boxShadow: isSelected ? "0 0 10px rgba(201, 161, 90, 0.3)" : "none",
                      cursor: "pointer",
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <IconComp size={14} />
                      <span>{opt.label}</span>
                    </span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: isSelected ? "#3d2b07" : COLORS.muted }}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Launch Game Button */}
          <GoldButton
            onClick={startGame}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <span>ابدأ اللعبة</span>
            <ArrowLeft size={17} />
          </GoldButton>
        </div>
      )}

      {scores.some((s) => s > 0) && (
        <div
          className="flex items-center justify-between pt-2"
          style={{ borderTop: `1px solid ${COLORS.hairline}`, fontSize: 12, color: COLORS.muted }}
        >
          <span>عندكم نقط محفوظة من جولة سابقة</span>
          <button
            type="button"
            onClick={handleResetScores}
            className="btn-interactive inline-flex items-center gap-1"
            style={{
              color: COLORS.redStamp,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <RotateCcw size={13} />
            <span>تصفير النقط</span>
          </button>
        </div>
      )}
    </div>
  );
}
