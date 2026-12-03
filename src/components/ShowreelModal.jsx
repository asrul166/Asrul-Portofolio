import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { stopMusic } from "../lib/sound";

// Video 28 detik dari folder portfolio-video (Remotion), dikompres ke 720p.
// Baru diunduh saat modal ini dibuka.
export default function ShowreelModal({ onClose }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    // video punya musiknya sendiri, jadi chiptune easter egg dihentikan
    stopMusic();

    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const before = document.activeElement;
    closeRef.current?.focus();
    videoRef.current?.play().catch(() => {}); // dibuka lewat klik, jadi autoplay bersuara diizinkan

    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = panelRef.current?.querySelectorAll("button, video");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
      before?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
      <motion.div
        className="absolute inset-0 bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Showreel video"
        initial={{ opacity: 0, y: 30, rotate: -2, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative w-full max-w-4xl overflow-hidden rounded-xl border-2 border-fg bg-surface shadow-[8px_8px_0_var(--color-fg)]"
      >
        <div className="flex items-center gap-1.5 border-b-2 border-fg bg-sticker-pink px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="ml-2 font-mono text-xs font-bold">showreel.mp4 · 0:28</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close showreel"
            className="btn-press ml-auto grid h-7 w-7 place-items-center rounded-full border-2 border-blk bg-sticker-yellow text-blk shadow-[2px_2px_0_var(--color-blk)] outline-none focus-visible:ring-4 focus-visible:ring-sticker-blue"
          >
            <X size={14} />
          </button>
        </div>

        <video
          ref={videoRef}
          src="/showreel/showreel.mp4"
          poster="/showreel/poster.webp"
          width="1280"
          height="720"
          controls
          playsInline
          preload="none"
          className="block aspect-video h-auto w-full bg-blk"
        >
          Your browser can't play this video.
        </video>
      </motion.div>
    </div>
  );
}
