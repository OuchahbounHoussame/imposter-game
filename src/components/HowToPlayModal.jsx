import React from "react";
import { X, Users, EyeOff, MessageCircle, Vote, Target } from "lucide-react";
import { COLORS, DISPLAY_FONT } from "./constants";
import GoldButton from "./GoldButton";
import { playClick } from "./sound";

const STEPS = [
  {
    icon: Users,
    title: "1. جمع الصحاب وختار الفئة",
    desc: "حدّد عدد اللاعبين (من 3 لـ 8)، كتب الأسماء وختار فئة الكلمات ووقت النقاش.",
  },
  {
    icon: EyeOff,
    title: "2. كل واحد يشوف ملفّو سرّاً",
    desc: "كلشي كتوصلو نفس الكلمة السرية، إلا واحد فقط هو «الغريب» اللي ما كيعرفش الكلمة.",
  },
  {
    icon: MessageCircle,
    title: "3. ناقشو بلا ما تفضحو الكلمة",
    desc: "كل لاعب كيعطي تلميح خفيف على الكلمة. الغريب خاصو يمثل باللي فاهم وما يتكشفش!",
  },
  {
    icon: Vote,
    title: "4. صوّتو على الغريب",
    desc: "ملي يسالي النقاش، كل واحد كيصوّت على اللي شاكّ فيه. اللي جابها لاصقة كيربح نقطة.",
  },
  {
    icon: Target,
    title: "5. آخر فرصة للغريب",
    desc: "إلا تكشف الغريب، كتبقى ليه فرصة أخيرة يخمّن الكلمة الصحيحة من 8 اختيارات ويربح نقطة!",
  },
];

export default function HowToPlayModal({ onClose }) {
  const handleClose = () => {
    playClick();
    onClose();
  };

  return (
    <div
      onClick={handleClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-phase-entry"
        style={{
          width: "100%",
          maxWidth: 420,
          maxHeight: "86dvh",
          overflowY: "auto",
          background: COLORS.panel,
          border: `1px solid ${COLORS.gold}`,
          borderRadius: 18,
          padding: "20px 18px",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          textAlign: "right",
        }}
      >
        <div
          className="flex items-center justify-between pb-3"
          style={{ borderBottom: `1px solid ${COLORS.hairline}` }}
        >
          <div>
            <div
              style={{
                fontFamily: DISPLAY_FONT,
                color: COLORS.gold,
                fontSize: 24,
                fontWeight: 700,
                lineHeight: 1.2,
              }}
            >
              كيفاش نلعبو؟
            </div>
            <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>
              قواعد لعبة الغريب فـ 30 ثانية
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="btn-interactive"
            aria-label="إغلاق"
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: COLORS.panelSoft,
              border: `1px solid ${COLORS.hairline}`,
              color: COLORS.cream,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {STEPS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                borderRadius: 12,
                padding: "11px 12px",
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "rgba(201, 161, 90, 0.14)",
                  border: `1px solid rgba(201, 161, 90, 0.35)`,
                  color: COLORS.goldSoft,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <Icon size={17} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: COLORS.goldSoft, fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
                  {title}
                </div>
                <div style={{ color: COLORS.cream, fontSize: 12, lineHeight: 1.55, opacity: 0.9 }}>
                  {desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        <GoldButton onClick={handleClose} style={{ marginTop: 2 }}>
          فهمت، يالله نبداو!
        </GoldButton>
      </div>
    </div>
  );
}
