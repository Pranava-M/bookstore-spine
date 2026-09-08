import { useRef, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const INTRO_KEY = "spine_intro_seen";

export function markIntroSeen() {
  localStorage.setItem(INTRO_KEY, "1");
}

export function hasSeenIntro() {
  return localStorage.getItem(INTRO_KEY) === "1";
}

export default function Arrival() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [formActive, setFormActive] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Scrub the video's current frame directly from scroll position — the
  // same "camera moves as you scroll" idea as the portfolio's pinned
  // scenes, just driving real video frames instead of a static plate.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const video = videoRef.current;
    if (video && video.duration) {
      video.currentTime = v * video.duration;
    }
    setFormActive(v > 0.8);
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const formOpacity = useTransform(scrollYProgress, [0.78, 0.98], [0, 1]);
  const formY = useTransform(scrollYProgress, [0.78, 0.98], [24, 0]);

  const skipToLogin = useCallback(() => {
    markIntroSeen();
    navigate("/login");
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      setTransitioning(true);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  function handleBurstComplete() {
    markIntroSeen();
    navigate("/");
  }

  return (
    <div ref={containerRef} className="relative h-[320vh] bg-void">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          src="/video/approach.mp4"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Legibility gradients over the footage */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/80 via-transparent to-void/90" />
        <div className="pointer-events-none absolute inset-0 bg-black/20" />

        {/* Skip control — always available, never force a replay on anyone */}
        <button
          onClick={skipToLogin}
          className="absolute right-5 top-5 z-20 rounded-full border border-bone/25 bg-void/40 px-4 py-2 text-[0.65rem] uppercase tracking-[0.18em] text-bone/80 backdrop-blur transition-colors hover:border-ember hover:text-ember"
        >
          Skip intro
        </button>

        {/* Wordmark, fades early */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="absolute inset-x-0 top-14 z-10 flex flex-col items-center"
        >
          <p className="font-display text-3xl uppercase tracking-wide text-bone">Spine</p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-bone/70">
            A shelf worth walking to.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: cueOpacity }}
          className="absolute inset-x-0 bottom-10 z-10 flex flex-col items-center gap-2 text-bone/70"
        >
          <span className="h-8 w-px animate-pulse bg-bone/40" />
          <span className="text-[0.65rem] uppercase tracking-[0.3em]">Scroll to enter</span>
        </motion.div>

        {/* Login gate, appears once the door fills the frame */}
        <motion.div
          style={{ opacity: formOpacity, y: formY, pointerEvents: formActive ? "auto" : "none" }}
          className="absolute inset-0 z-10 flex items-center justify-center px-4"
        >
          <div className="w-full max-w-[300px] rounded-sm border border-bone/15 bg-void/55 p-6 backdrop-blur-md">
            <p className="text-center text-[0.6rem] uppercase tracking-[0.25em] text-ember">
              The door is locked
            </p>
            <h1 className="mt-1.5 text-center font-display text-lg uppercase text-bone">
              Log in to enter
            </h1>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-bone/20 bg-void/60 px-3 py-2 text-sm text-bone placeholder:text-bone/40 outline-none focus:border-ember"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-bone/20 bg-void/60 px-3 py-2 text-sm text-bone placeholder:text-bone/40 outline-none focus:border-ember"
              />

              {error && <p className="text-center text-xs text-ember">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-sm bg-ember py-2.5 text-xs font-semibold uppercase tracking-wide text-void transition-colors hover:bg-ember/90 disabled:opacity-60"
              >
                {submitting ? "Unlocking…" : "Unlock the door"}
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-[0.65rem] text-bone/60">
              <button
                onClick={() =>
                  showToast("Password reset isn't wired up in this demo — try the demo login.", "error")
                }
                className="uppercase tracking-wide hover:text-bone"
              >
                Forgot password
              </button>
              <Link
                to="/register"
                onClick={markIntroSeen}
                className="uppercase tracking-wide text-ember hover:underline"
              >
                Create account
              </Link>
            </div>

            <p className="mt-4 text-center text-[0.65rem] text-bone/50">
              demo@spine.dev / spine1234
            </p>
          </div>
        </motion.div>
      </div>

      {transitioning && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 30, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.19, 1, 0.22, 1] }}
          onAnimationComplete={handleBurstComplete}
          style={{
            position: "fixed",
            zIndex: 200,
            left: "42%",
            top: "56%",
            width: "40px",
            height: "40px",
            marginLeft: "-20px",
            marginTop: "-20px",
            borderRadius: "9999px",
            background: "radial-gradient(circle, #ffdca8 0%, #ff6a1b 55%, #04060a 100%)",
          }}
        />
      )}
    </div>
  );
}
