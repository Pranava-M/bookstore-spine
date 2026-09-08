import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import PageTransition from "../components/PageTransition.jsx";
import AnimatedNumber from "../components/AnimatedNumber.jsx";

export default function Checkout() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <PageTransition className="min-h-screen bg-void">
      <Navbar />

      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        {order ? (
          <>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ember/10"
            >
              <CheckCircle2 size={32} className="text-ember" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="mt-6 font-display text-3xl uppercase text-bone"
            >
              Order placed
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mt-2 text-sm text-ash"
            >
              This is a demo checkout, so nothing was actually charged — but your order is
              saved to your account.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mt-8 rounded-sm border border-hairline bg-panel p-6 text-left"
            >
              <ul className="divide-y divide-hairline">
                {order.items.map((item) => (
                  <li key={item.book} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="text-bone">{item.title}</p>
                      <p className="text-xs text-ash">
                        {item.author} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-display text-ember">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-hairline pt-4">
                <span className="text-sm uppercase tracking-wide text-ash">Total</span>
                <span className="font-display text-xl text-bone">
                  <AnimatedNumber value={order.total} prefix="$" duration={1.1} />
                </span>
              </div>
            </motion.div>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl uppercase text-bone">No recent order</h1>
            <p className="mt-2 text-sm text-ash">
              Looks like you navigated here directly. Check your order history instead.
            </p>
          </>
        )}

        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/catalog"
            className="rounded-full border border-hairline px-5 py-2.5 text-xs uppercase tracking-wide text-bone hover:border-ember"
          >
            Keep browsing
          </Link>
          <Link
            to="/profile"
            className="rounded-full bg-ember px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-void hover:bg-ember/90"
          >
            View orders
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
