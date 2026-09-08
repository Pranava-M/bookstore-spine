import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition className="flex min-h-screen items-center justify-center bg-void px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
        className="w-full max-w-sm"
      >
        <Link to="/" className="mb-8 block font-display text-2xl uppercase tracking-wide text-bone">
          Spine
        </Link>

        <div className="rounded-sm border border-hairline bg-panel p-7">
          <h1 className="font-display text-xl uppercase text-bone">Welcome back</h1>
          <p className="mt-1 text-sm text-ash">Log in to pick up right where you left off.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-wide text-ash">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-ember"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs uppercase tracking-wide text-ash">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-ember"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="rounded-sm border border-ember/40 bg-ember/10 px-3 py-2 text-sm text-ember">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-sm bg-ember py-2.5 text-sm font-semibold uppercase tracking-wide text-void transition-colors hover:bg-ember/90 disabled:opacity-60"
            >
              {submitting ? "Logging in…" : "Log in"}
            </button>
          </form>

          <p className="mt-5 rounded-sm border border-hairline bg-ink px-3 py-2.5 text-xs text-ash">
            Just browsing? Use the demo account —{" "}
            <span className="text-bone">demo@spine.dev</span> /{" "}
            <span className="text-bone">spine1234</span>
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-ash">
          New here?{" "}
          <Link to="/register" className="text-ember hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </PageTransition>
  );
}
