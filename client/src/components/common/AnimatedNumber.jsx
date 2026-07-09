import React, { useState, useEffect, useRef } from "react";

export default function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(typeof value === "number" ? 0 : value);
  const prevRef = useRef(typeof value === "number" ? 0 : null);

  useEffect(() => {
    if (typeof value !== "number") {
      setDisplay(value);
      return;
    }
    const start = prevRef.current ?? 0;
    const end = value;
    const duration = 550;
    const startTime = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prevRef.current = end;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{display}</>;
}
