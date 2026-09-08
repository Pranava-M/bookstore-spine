import { useEffect, useState } from "react";
import { animate } from "framer-motion";

export default function AnimatedNumber({ value, prefix = "", decimals = 2, duration = 0.9 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      ease: [0.19, 1, 0.22, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [value, duration]);

  return (
    <>
      {prefix}
      {display.toFixed(decimals)}
    </>
  );
}
