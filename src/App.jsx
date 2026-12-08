import React, { useState, useEffect, useRef } from "react";
import { Sun, Moon, Volume2, VolumeX, Trophy, HelpCircle } from "lucide-react";
import { COLORS, DISPLAY_FONT, BODY_FONT, CATEGORIES, CAT_NAMES, AVATAR_COLORS } from "./components/constants";
import { randInt, shuffle } from "./components/helpers";
import LeaderboardModal from "./components/LeaderboardModal";
import HowToPlayModal from "./components/HowToPlayModal";
import SetupPhase from "./components/SetupPhase";
import PassingPhase from "./components/PassingPhase";
import DiscussPhase from "./components/DiscussPhase";
import VotingPhase from "./components/VotingPhase";
import VotingDonePhase from "./components/VotingDonePhase";
import ImpostorGuessPhase from "./components/ImpostorGuessPhase";
import FinalPhase from "./components/FinalPhase";
import GameIntro from "./components/GameIntro";

import { setSoundMuted, playClick } from "./components/sound";

export default function App() {
  // ── Intro ("launch" on first open ~3s | "round" on game start ~1s | null) ──
  const [introMode, setIntroMode] = useState("launch");
  const [soundMuted, setMutedState] = useState(false);

  const toggleSound = () => {
    const next = !soundMuted;
    setMutedState(next);
    setSoundMuted(next);
  };

  const [phase, setPhase] = useState("setup");
  // setup | passing | discuss | voting | votingDone | impostorGuess | final

  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) return saved;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "dark";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light-theme", "dark-theme");
    root.classList.add(`${theme}-theme`);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const [playerCount, setPlayerCount] = useState(5);
  const [names, setNames] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = JSON.parse(localStorage.getItem("imposter_player_names") || "null");
        if (Array.isArray(saved) && saved.length >= 3) return saved;
      } catch {
        // ignore invalid storage
      }
    }
    return ["", "", "", "", ""];
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("imposter_player_names", JSON.stringify(names));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [names]);
  const [category, setCategory] = useState("عشوائي");
  const [word, setWord] = useState("");
  const [catUsed, setCatUsed] = useState("");
  const [impostorIndex, setImpostorIndex] = useState(0);

  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [advancing, setAdvancing] = useState(false);

  const [timerDuration, setTimerDuration] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("imposter_timer_duration");
      if (saved !== null) return parseInt(saved, 10);
    }
    return 0; // Default: بدون تايمر (مفتوح)
  });

  const updateTimerDuration = (dur) => {
    setTimerDuration(dur);
    if (typeof window !== "undefined") {
      localStorage.setItem("imposter_timer_duration", dur.toString());
    }
  };

  const [seconds, setSeconds] = useState(180);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const [scores, setScores] = useState([0, 0, 0, 0, 0]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const [voterIndex, setVoterIndex] = useState(0);
  const [votes, setVotes] = useState([]);
  const [voteConfirmed, setVoteConfirmed] = useState(false);
  const [votingRevealed, setVotingRevealed] = useState(false);

  const [guessOptions, setGuessOptions] = useState([]);
  const [guessPicked, setGuessPicked] = useState(null);

  useEffect(() => {
    setNames((prev) => {
      const arr = [...prev];
      while (arr.length < playerCount) arr.push("");
      return arr.slice(0, playerCount);
    });
    setScores((prev) => {
      const arr = [...prev];
      while (arr.length < playerCount) arr.push(0);
      return arr.slice(0, playerCount);
    });
  }, [playerCount]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) return 0;
          return s - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (seconds === 0 && running) {
      setRunning(false);
    }
  }, [seconds, running]);

  function startGame() {
    const chosenCat = category === "عشوائي" ? CAT_NAMES[randInt(CAT_NAMES.length)] : category;
    const list = CATEGORIES[chosenCat];
    const chosenWord = list[randInt(list.length)];
    const imp = randInt(playerCount);
    setCatUsed(chosenCat);
    setWord(chosenWord);
    setImpostorIndex(imp);
    setCurrent(0);
    setFlipped(false);
    setAdvancing(false);
    setSeconds(timerDuration > 0 ? timerDuration : 180);
    setRunning(false);
    setVoterIndex(0);
    setVotes(Array(playerCount).fill(null));
    setVoteConfirmed(false);
    setVotingRevealed(false);
    setGuessPicked(null);
    setPhase("passing");
  }

  function playerLabel(i) {
    const rawName = names[i] && names[i].trim() ? names[i].trim() : `اللاعب ${i + 1}`;
    // Check for duplicates to avoid confusion
    const isDuplicate = names.some((n, idx) => idx !== i && n.trim() === rawName);
    return isDuplicate ? `${rawName} (${i + 1})` : rawName;
  }

  function handleReveal() {
    setFlipped(true);
  }

  function handleNext() {
    setFlipped(false);
    setAdvancing(true);
    setTimeout(() => {
      setAdvancing(false);
      if (current + 1 < playerCount) {
        setCurrent((c) => c + 1);
      } else {
        setSeconds(timerDuration > 0 ? timerDuration : 180);
        setRunning(timerDuration > 0);
        setPhase("discuss");
      }
    }, 650);
  }

  function fmtTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  }

  function goToVoting() {
    setRunning(false);
    setVoterIndex(0);
    setVotes(Array(playerCount).fill(null));
    setVoteConfirmed(false);
    setVotingRevealed(false);
    setPhase("voting");
  }

  function castVote(suspectIdx) {
    const arr = [...votes];
    arr[voterIndex] = suspectIdx;
    setVotes(arr);
    setVoteConfirmed(true);
  }

  function nextVoter() {
    setVoteConfirmed(false);
    if (voterIndex + 1 < playerCount) {
      setVoterIndex((v) => v + 1);
    } else {
      setPhase("votingDone");
    }
  }

  function revealImpostor() {
    const updated = [...scores];
    votes.forEach((v, voter) => {
      if (v === impostorIndex) updated[voter] += 1;
    });
    setScores(updated);
    setVotingRevealed(true);
  }

  function goToImpostorGuess() {
    const list = CATEGORIES[catUsed].filter((w) => w !== word);
    const decoys = shuffle(list).slice(0, 7);
    setGuessOptions(shuffle([word, ...decoys]));
    setGuessPicked(null);
    setPhase("impostorGuess");
  }

  function pickGuess(w) {
    if (guessPicked) return;
    setGuessPicked(w);
    if (w === word) {
      const updated = [...scores];
      updated[impostorIndex] += 1;
      setScores(updated);
    }
  }

  function resetRound() {
    setPhase("setup");
    setRunning(false);
    clearInterval(intervalRef.current);
  }

  function resetScores() {
    setScores(Array(playerCount).fill(0));
  }

  function sortedIdx() {
    return Array.from({ length: playerCount })
      .map((_, i) => i)
      .sort((a, b) => scores[b] - scores[a]);
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [phase]);

  const showLbButton = phase !== "setup" && phase !== "passing";

  const introPlayers = names.some((n) => n && n.trim())
    ? names.map((n, i) => ({
        name: n && n.trim() ? n.trim() : `اللاعب ${i + 1}`,
        color: AVATAR_COLORS[i % AVATAR_COLORS.length],
      }))
    : [];

  return (
    <>
      {/* ── Suspect Lineup Intro (position:fixed, z=9999) ── */}
      {introMode && (
        <GameIntro
          key={introMode}
          players={introPlayers}
          shortMode={introMode === "round"}
          autoAdvance={introMode === "round"}
          onFinish={() => setIntroMode(null)}
        />
      )}

      <div
        dir="rtl"
        style={{
          minHeight: "100dvh",
          width: "100%",
          background: `radial-gradient(1000px 520px at 50% 0%, ${COLORS.panel}, ${COLORS.ink})`,
          fontFamily: BODY_FONT,
          color: COLORS.cream,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 18px)",
          paddingLeft: 16,
          paddingRight: 16,
          visibility: introMode === "launch" ? "hidden" : "visible",
          pointerEvents: introMode ? "none" : "auto",
        }}
      >
        {/* ── Slim Top App Bar ── */}
        <header
          style={{
            width: "100%",
            maxWidth: 440,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 40,
            flexShrink: 0,
            zIndex: 20,
          }}
        >
          {/* Right side (RTL start): Compact brand on non-setup phases, or How-to-Play pill on setup */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {phase !== "setup" ? (
              <>
                <img
                  src="/logo-mascot.png"
                  alt="الغريب"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                  }}
                />
                <span
                  style={{
                    fontFamily: DISPLAY_FONT,
                    color: COLORS.gold,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: 0.4,
                  }}
                >
                  الغريب
                </span>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowHowToPlay(true);
                }}
                className="btn-interactive"
                style={{
                  background: COLORS.panelSoft,
                  border: `1px solid ${COLORS.hairline}`,
                  color: COLORS.goldSoft,
                  borderRadius: 20,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <HelpCircle size={15} />
                <span>كيفاش نلعبو؟</span>
              </button>
            )}
          </div>

          {/* Left side (RTL end): Action buttons (HowToPlay, Leaderboard, Sound, Theme) */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {phase !== "setup" && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowHowToPlay(true);
                }}
                className="btn-interactive"
                style={{
                  background: COLORS.panelSoft,
                  border: `1px solid ${COLORS.hairline}`,
                  color: COLORS.goldSoft,
                  borderRadius: "50%",
                  width: 34,
                  height: 34,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                aria-label="كيفاش نلعبو؟"
              >
                <HelpCircle size={16} />
              </button>
            )}
            {showLbButton && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowLeaderboard(true);
                }}
                className="btn-interactive"
                style={{
                  background: COLORS.panelSoft,
                  border: `1px solid ${COLORS.gold}`,
                  color: COLORS.goldSoft,
                  borderRadius: 20,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <Trophy size={14} />
                <span>الترتيب</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClick();
                toggleSound();
              }}
              className="btn-interactive"
              style={{
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                color: COLORS.goldSoft,
                borderRadius: "50%",
                width: 34,
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              aria-label="Toggle Sound"
            >
              {soundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                toggleTheme();
              }}
              className="btn-interactive"
              style={{
                background: COLORS.panelSoft,
                border: `1px solid ${COLORS.hairline}`,
                color: COLORS.goldSoft,
                borderRadius: "50%",
                width: 34,
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              aria-label="Toggle Theme"
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        {/* How to play modal */}
        {showHowToPlay && (
          <HowToPlayModal onClose={() => setShowHowToPlay(false)} />
        )}

        {/* Leaderboard modal */}
        {showLeaderboard && (
          <LeaderboardModal
            setShowLeaderboard={setShowLeaderboard}
            sortedIdx={sortedIdx}
            playerLabel={playerLabel}
            scores={scores}
          />
        )}

        {/* ── Balanced Centered Main Stage (safe scroll when content is tall) ── */}
        <main
          style={{
            flex: 1,
            width: "100%",
            maxWidth: 440,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          <div style={{ width: "100%", margin: "auto 0" }}>
            {phase === "setup" && (
              <div className="text-center mb-4">
                <img
                  src="/logo-mascot.png"
                  alt="شعار لعبة الغريب"
                  className="animate-mascot-float"
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 22,
                    display: "block",
                    margin: "0 auto 10px",
                    border: `1.5px solid rgba(201, 161, 90, 0.5)`,
                  }}
                />
                <div
                  style={{
                    fontFamily: DISPLAY_FONT,
                    color: COLORS.gold,
                    fontSize: 40,
                    fontWeight: 700,
                    lineHeight: 1.4,
                    marginBottom: 8,
                    letterSpacing: 0.5,
                    textShadow: "0 3px 16px rgba(201,161,90,0.3)",
                  }}
                >
                  الغريب
                </div>
                <div style={{ color: COLORS.muted, fontSize: 13.5, fontWeight: 600 }}>
                  ملف سري &middot; لعبة الكلمة المخفية
                </div>
              </div>
            )}

        {/* ---- SETUP ---- */}
        {phase === "setup" && (
          <SetupPhase
            playerCount={playerCount}
            setPlayerCount={setPlayerCount}
            names={names}
            setNames={setNames}
            category={category}
            setCategory={setCategory}
            timerDuration={timerDuration}
            setTimerDuration={updateTimerDuration}
            startGame={startGame}
            scores={scores}
            resetScores={resetScores}
          />
        )}

        {/* ---- PASSING / REVEAL ---- */}
        {phase === "passing" && (
          <PassingPhase
            current={current}
            playerCount={playerCount}
            playerLabel={playerLabel}
            flipped={flipped}
            advancing={advancing}
            handleReveal={handleReveal}
            handleNext={handleNext}
            impostorIndex={impostorIndex}
            catUsed={catUsed}
            word={word}
          />
        )}

        {/* ---- DISCUSS / TIMER ---- */}
        {phase === "discuss" && (
          <DiscussPhase
            seconds={seconds}
            setSeconds={setSeconds}
            running={running}
            setRunning={setRunning}
            fmtTime={fmtTime}
            goToVoting={goToVoting}
            timerDuration={timerDuration}
            setTimerDuration={updateTimerDuration}
          />
        )}

        {/* ---- VOTING ---- */}
        {phase === "voting" && (
          <VotingPhase
            voterIndex={voterIndex}
            playerCount={playerCount}
            playerLabel={playerLabel}
            voteConfirmed={voteConfirmed}
            castVote={castVote}
            nextVoter={nextVoter}
          />
        )}

        {/* ---- VOTING DONE / REVEAL IMPOSTOR ---- */}
        {phase === "votingDone" && (
          <VotingDonePhase
            votingRevealed={votingRevealed}
            revealImpostor={revealImpostor}
            impostorIndex={impostorIndex}
            playerLabel={playerLabel}
            votes={votes}
            goToImpostorGuess={goToImpostorGuess}
          />
        )}

        {/* ---- IMPOSTOR GUESS ---- */}
        {phase === "impostorGuess" && (
          <ImpostorGuessPhase
            impostorIndex={impostorIndex}
            playerLabel={playerLabel}
            guessOptions={guessOptions}
            guessPicked={guessPicked}
            pickGuess={pickGuess}
            word={word}
            setPhase={setPhase}
          />
        )}

        {/* ---- FINAL ---- */}
        {phase === "final" && (
          <FinalPhase
            catUsed={catUsed}
            word={word}
            impostorIndex={impostorIndex}
            playerLabel={playerLabel}
            sortedIdx={sortedIdx}
            scores={scores}
            resetRound={resetRound}
          />
        )}
          </div>
        </main>
      </div>
    </>
  );
}
