import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Square } from "lucide-react";
import { playMusic, stopMusic, useMusicPlaying } from "../lib/sound";
import { toast } from "../lib/toast";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

// ↑↑↓↓←→←→ B A di mana saja (kecuali saat mengetik di kolom isian) memutar soundtrack chiptune.
function useKonami(onUnlock) {
  useEffect(() => {
    let pos = 0;
    const onKey = (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || t.closest("input, textarea, select"))) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === KONAMI[pos]) pos += 1;
      else if (key === "ArrowUp") pos = pos === 2 ? 2 : 1; // ↑↑↑ tetap dihitung sebagai awal ↑↑
      else pos = 0;
      if (pos === KONAMI.length) {
        pos = 0;
        onUnlock();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onUnlock]);
}

const unlock = () => {
  playMusic();
  toast("Cheat code unlocked: chiptune mode ♪");
};

// Pil "now playing" + garis scanline CRT tipis selama musik chiptune diputar.
export default function NowPlaying() {
  const playing = useMusicPlaying();
  useKonami(unlock);

  return createPortal(
    <AnimatePresence>
      {playing && (
        <React.Fragment key="music">
          <motion.div
            aria-hidden="true"
            className="crt-scanlines pointer-events-none fixed inset-0 z-[55]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: 4 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="fixed bottom-6 left-6 z-[75] flex items-center gap-3 rounded-md border-2 border-fg bg-sticker-yellow py-1.5 pl-3 pr-1.5 font-mono text-xs font-bold text-blk shadow-[4px_4px_0_var(--color-fg)]"
          >
            <span aria-hidden="true" className="eq flex h-3.5 items-end gap-[2px]">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span>asrul.chip</span>
            <button
              type="button"
              onClick={stopMusic}
              aria-label="Stop music"
              className="grid h-6 w-6 place-items-center rounded border-2 border-blk bg-cream outline-none focus-visible:ring-2 focus-visible:ring-blk"
            >
              <Square size={10} fill="currentColor" />
            </button>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>,
    document.body
  );
}
