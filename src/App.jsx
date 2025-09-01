import { useEffect, useMemo, useRef, useState } from "react";
import Confetti from "react-confetti";
import { motion } from "framer-motion";

const BLESSINGS = [
  "🍁 May September bring you calm mornings and happy news.",
  "🍂 Fresh month, fresh energy. You’ve got this!",
  "🌞 New season, new wins. I’m rooting for you!",
  "💛 You are loved, guided, and supported.",
  "✨ Tiny steps this month → big magic."
];

function useWindowSize() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

// tiny chime using WebAudio (no audio file needed)
function useChime() {
  const ctxRef = useRef(null);
  const play = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      let t = ctx.currentTime;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = "sine";
        osc.connect(gain);
        gain.connect(ctx.destination);

        const dur = 0.15;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.start(t);
        osc.stop(t + dur);

        t += 0.12 + (i === notes.length - 1 ? 0 : 0);
      });
    } catch {}
  };
  return play;
}

function FallingLeaves() {
  // create 18 leaves with random positions/delays
  const leaves = useMemo(() => Array.from({ length: 18 }, (_, id) => ({
    id,
    left: Math.random() * 100, // vw
    delay: Math.random() * 6,  // s
    duration: 6 + Math.random() * 6 // s
  })), []);
  const glyphs = ["🍁", "🍂", "🍃"];

  return (
    <div className="leaves">
      {leaves.map(l => (
        <span
          key={l.id}
          className="leaf"
          style={{
            left: `${l.left}vw`,
            animationDelay: `${l.delay}s`,
            animationDuration: `${l.duration}s`
          }}
        >
          {glyphs[l.id % glyphs.length]}
        </span>
      ))}
    </div>
  );
}

function App() {
  //state and Logic
  const [message, setMessage] = useState("");
  const [confettiKey, setConfettiKey] = useState(0);
  const { w, h } = useWindowSize();
  const playChime = useChime();

  //event handlers or Helpers
  const getBlessing = () => {
    const pick = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    setMessage(pick);
    setConfettiKey(k => k + 1); // retrigger confetti burst
    playChime();
  };

  //what UI should look like / Render jsx85
  return (
    <div className="app">
      {/* background layers */}
      <div className="bg-gradient" />
      <FallingLeaves />

      {/* confetti on click */}
      <Confetti key={confettiKey} width={w} height={h} numberOfPieces={500} recycle={false} />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="card"
      >
        <motion.h1
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 140 }}
          className="title"
        >
          🍂 Happy September! 🍂
        </motion.h1>

        <p className="subtitle">September: The other January ;p</p>

        <motion.button
          whileTap={{ scale: 0.95 }}
          className="btn"
          onClick={getBlessing}
        >
          Click for a September blessing ✨
        </motion.button>

        {message && (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="blessing"
          >
            {message}
          </motion.p>
        )}
      </motion.div>

      <footer className="foot">
        created with love · share with someone you love - LL
      </footer>
    </div>
  );
}

export default App;
