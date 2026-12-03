import React, { useEffect, useState } from "react";
import { play } from "../lib/sound";

export default function Typed({ text, speed = 70 }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => {
      setN(n + 1);
      if (n % 2 === 0 && text[n] !== " ") play.type();
    }, speed);
    return () => clearTimeout(t);
  }, [n, text, speed]);

  return (
    <span>
      {text.slice(0, n)}
      <span className="ml-0.5 inline-block animate-pulse">▍</span>
    </span>
  );
}