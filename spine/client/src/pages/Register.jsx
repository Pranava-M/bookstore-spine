import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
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
          <h1 className="font-display text-xl uppercase text-bone">Create your account</h1>
          <p className="mt-1 text-sm text-ash">Start your shelf in under a minute.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs uppercase tracking-wide text-ash">
                Name
              </label>
              <input
                id="name"
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-ember"
                placeholder="Jordan Lee"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-wide text-ash">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-hairline bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-ember"
                placeholder="At least 6 characters"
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
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-ash">
          Already have an account?{" "}
          <Link to="/login" className="text-ember hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </PageTransition>
  );
}
