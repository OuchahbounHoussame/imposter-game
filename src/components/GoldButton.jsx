import React from "react";
import { COLORS } from "./constants";
import { playClick } from "./sound";

export default function GoldButton({ onClick, children, style }) {
  const handleClick = (e) => {
    playClick();
    if (onClick) onClick(e);
  };

  return (
    <button
      onClick={handleClick}
      className="btn-interactive"
      style={{
        width: "100%",
        background: `linear-gradient(180deg, ${COLORS.goldSoft}, ${COLORS.gold})`,
        color: COLORS.ink,
        fontWeight: 700,
        fontSize: 15,
        border: "none",
        borderRadius: 10,
        padding: "16px 0",
        cursor: "pointer",
        boxShadow: "0 4px 14px rgba(201, 161, 90, 0.25)",
        ...style,
      }}
    >
      {children}
    </button>
  );
}
