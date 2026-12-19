"use client";
import { useEffect, useState } from "react";
// Chiffre animé de 0 à la valeur (respecte la préférence « réduire les animations »).
export default function Compteur({ n }) {
  const [v, setV] = useState(n);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || n === 0) { setV(n); return; }
    let raf; const t0 = performance.now(); const d = 900;
    const pas = (t) => { const k = Math.min(1, (t - t0) / d); setV(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(pas); };
    setV(0); raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{v}</>;
}
