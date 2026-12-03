"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

export function AnimatedNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const duration = 650;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <motion.span initial={{ opacity: .4 }} animate={{ opacity: 1 }}>{shown.toLocaleString("id-ID")}</motion.span>;
}
