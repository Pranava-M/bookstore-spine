import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { Search, ShoppingCart, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function NavLink({ to, children }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={`relative pb-1 text-[0.68rem] uppercase tracking-[0.18em] transition-colors ${
        active ? "text-bone" : "text-ash hover:text-bone"
      }`}
    >
      {children}
      <span
        className={`absolute inset-x-0 -bottom-0.5 h-px bg-ember transition-transform duration-500 ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  // Hide on scroll-down, reveal on scroll-up — a small, premium-feeling
  // wayfinding cue rather than a navbar that just sits there.
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  useMotionValueEvent(scrollY, "change", (y) => {
    const goingDown = y > lastY.current && y > 120;
    setHidden(goingDown);
    lastY.current = y;
  });

  // Pop the cart badge whenever the count changes
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);
  useEffect(() => {
    if (count !== prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 400);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
  }, [count]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/catalog?search=${encodeURIComponent(search)}`);
  }

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
      className="sticky top-0 z-40 border-b border-hairline/70 bg-void/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
        <Link to="/" className="shrink-0 font-display text-xl uppercase tracking-wide text-bone">
          Spine
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/catalog">Browse</NavLink>
        </nav>

        <form onSubmit={handleSearch} className="ml-auto flex max-w-xs flex-1 items-center">
          <div className="flex w-full items-center gap-2 rounded-full border border-hairline bg-ink px-3 py-1.5 transition-colors focus-within:border-ember/60">
            <Search size={14} className="text-ash" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, authors…"
              className="w-full bg-transparent text-sm text-bone placeholder:text-ash focus:outline-none"
            />
          </div>
        </form>

        <motion.button
          onClick={() => setDrawerOpen(true)}
          whileTap={{ scale: 0.9 }}
          className="relative rounded-full p-2 text-bone transition-colors hover:text-ember"
          aria-label="Open cart"
        >
          <motion.span
            animate={bump ? { rotate: [0, -12, 10, -6, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="block"
          >
            <ShoppingCart size={19} />
          </motion.span>
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: bump ? [1, 1.35, 1] : 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
                className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ember px-1 text-[0.62rem] font-semibold text-void"
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {user ? (
          <div className="flex items-center gap-2 border-l border-hairline pl-3">
            <Link
              to="/profile"
              className="flex items-center gap-1.5 text-xs text-ash hover:text-bone"
              title="Profile"
            >
              <User size={16} />
              <span className="hidden md:inline">{user.name.split(" ")[0]}</span>
            </Link>
            <button
              onClick={logout}
              className="rounded-full p-2 text-ash transition-colors hover:text-ember"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-full border border-hairline px-3.5 py-1.5 text-xs uppercase tracking-wide text-bone transition-colors hover:border-ember hover:text-ember"
          >
            Log in
          </Link>
        )}
      </div>
    </motion.header>
  );
}
