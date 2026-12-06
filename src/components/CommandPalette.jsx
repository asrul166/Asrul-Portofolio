import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AtSign,
  Copy,
  CornerDownLeft,
  Film,
  FolderOpen,
  Github,
  Home,
  Layers,
  Linkedin,
  Music,
  Send,
  SunMoon,
  User,
  Volume2,
} from "lucide-react";
import { GITHUB, INSTAGRAM, LINKEDIN } from "../data/site";
import { copyEmail } from "../lib/toast";
import { toggleTheme } from "../lib/theme";
import { openShowreel } from "../lib/showreel";
import { play, playMusic, toggleSound } from "../lib/sound";
import { findCommand } from "../lib/terminal";

const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const visit = (url) => () => window.open(url, "_blank", "noopener,noreferrer");

// Tambah perintah baru di sini. `keys` = kata kunci tambahan untuk pencarian.
const commands = [
  { id: "home", label: "cd ~/home", hint: "Back to top", keys: "top start", icon: Home, run: go("top") },
  { id: "about", label: "cat about.md", hint: "About, education, experience", keys: "bio", icon: User, run: go("about") },
  { id: "projects", label: "ls ./work", hint: "Work log", keys: "projects portfolio log", icon: FolderOpen, run: go("projects") },
  { id: "skills", label: "cat stack.json", hint: "Stack & tools", keys: "skills tech", icon: Layers, run: go("skills") },
  { id: "contact", label: "./contact --send", hint: "Get in touch", keys: "message hire", icon: Send, run: go("contact") },
  { id: "showreel", label: "./showreel.mp4", hint: "Watch the 28s video", keys: "video reel play watch", icon: Film, run: openShowreel },
  { id: "theme", label: "theme --toggle", hint: "Dark / light mode", keys: "dark light mode night", icon: SunMoon, run: toggleTheme },
  { id: "sound", label: "sound --toggle", hint: "8-bit sound effects", keys: "audio mute volume sfx retro", icon: Volume2, run: toggleSound },
  { id: "music", label: "play music", hint: "Chiptune soundtrack", keys: "song chiptune 8bit retro", icon: Music, run: playMusic },
  { id: "email", label: "copy email", hint: "Copy address to clipboard", keys: "mail gmail", icon: Copy, run: copyEmail },
  { id: "linkedin", label: "open linkedin", hint: LINKEDIN.label, keys: "cv resume work social", icon: Linkedin, run: visit(LINKEDIN.url) },
  { id: "github", label: "open github", hint: GITHUB.label, keys: "code repo", icon: Github, run: visit(GITHUB.url) },
  { id: "instagram", label: "open instagram", hint: INSTAGRAM.label, keys: "ig social", icon: AtSign, run: visit(INSTAGRAM.url) },
];

export default function CommandPalette({ onClose }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [log, setLog] = useState([]); // riwayat perintah terminal: { cmd, lines, error? }
  const input = useRef(null);
  const list = useRef(null);
  const screen = useRef(null);
  const dialog = useRef(null);
  const terminalCmd = findCommand(query);

  const q = query.trim().toLowerCase();
  const results = q
    ? commands.filter((c) => `${c.label} ${c.hint} ${c.keys}`.toLowerCase().includes(q))
    : commands;
  const selected = Math.min(index, Math.max(results.length - 1, 0));

  // fokus ke input saat dibuka, kembalikan fokus saat ditutup
  useEffect(() => {
    const before = document.activeElement;
    const panel = dialog.current;
    input.current?.focus();
    return () => {
      // jangan merebut fokus dari modal lain yang baru dibuka (mis. showreel)
      const now = document.activeElement;
      if (!now || now === document.body || panel?.contains(now)) before?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  const run = (cmd) => {
    onClose();
    cmd.run();
  };

  // perintah terminal: hasilnya dicetak di layar palette, palette tetap terbuka
  const runTerminal = (cmd) => {
    const res = cmd.run();
    setLog(res.clear ? [] : (prev) => [...prev, { cmd: query.trim(), lines: res.out }]);
    setQuery("");
    setIndex(0);
    if (res.close) {
      setTimeout(() => {
        onClose();
        res.then?.();
      }, res.out.length ? 700 : 0);
    } else {
      res.then?.();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex(results.length ? (selected + 1) % results.length : 0);
      play.type();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex(results.length ? (selected - 1 + results.length) % results.length : 0);
      play.type();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (terminalCmd) {
        play.click();
        runTerminal(terminalCmd);
      } else if (results[selected]) {
        play.click();
        run(results[selected]);
      } else if (q) {
        play.error();
        setLog((prev) => [...prev, { cmd: query.trim(), lines: [`command not found: ${query.trim()} — try \`help\``], error: true }]);
        setQuery("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault(); // fokus tetap di kolom input
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[14vh]">
      <motion.div
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        onClick={onClose}
      />

      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        initial={{ opacity: 0, y: -16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="relative w-full max-w-lg overflow-hidden rounded-xl border-2 border-fg bg-surface shadow-[8px_8px_0_var(--color-fg)]"
      >
        <div className="flex items-center gap-1.5 border-b-2 border-fg bg-sticker-yellow px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blk bg-cream" />
          <span className="ml-2 font-mono text-xs font-bold">asrul@portfolio: ~</span>
        </div>

        <label className="flex items-center gap-3 border-b-2 border-fg px-4 py-3 font-mono text-sm">
          <span aria-hidden="true" className="font-bold text-ok">$</span>
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
              play.type();
            }}
            onKeyDown={onKeyDown}
            placeholder="type a command… (or help)"
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[selected] ? `palette-${results[selected].id}` : undefined}
            autoComplete="off"
            spellCheck="false"
            className="w-full bg-transparent text-fg outline-none placeholder:text-muted"
          />
        </label>

        {log.length > 0 && (
          <div
            ref={screen}
            aria-live="polite"
            className="max-h-48 overflow-y-auto border-b-2 border-fg bg-blk px-4 py-3 font-mono text-xs leading-relaxed text-cream"
          >
            {log.map((entry, i) => (
              <div key={i} className="mb-2 last:mb-0">
                <div>
                  <span className="text-sticker-green">asrul@portfolio</span>
                  <span className="text-cream/60">:~$</span> {entry.cmd}
                </div>
                {entry.lines.map((line, j) => (
                  <div key={j} className={`whitespace-pre-wrap ${entry.error ? "text-sticker-pink" : "text-cream/85"}`}>
                    {line}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {terminalCmd && (
          <div className="flex items-center gap-2 border-b-2 border-fg bg-sticker-green px-4 py-1.5 font-mono text-[11px] font-bold text-blk">
            <CornerDownLeft size={12} /> run in terminal: {query.trim().toLowerCase()}
          </div>
        )}

        <ul ref={list} id="palette-list" role="listbox" aria-label="Commands" className="max-h-72 overflow-y-auto p-2">
          {results.map((c, i) => {
            const on = i === selected;
            return (
              <li
                key={c.id}
                id={`palette-${c.id}`}
                role="option"
                aria-selected={on}
                onPointerMove={() => setIndex(i)}
                onClick={() => run(c)}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-3 py-2 font-mono text-sm ${
                  on ? "border-fg bg-sticker-yellow" : "border-transparent text-fg"
                }`}
              >
                <c.icon size={15} className="shrink-0" />
                <span className="font-bold">{c.label}</span>
                <span className="ml-auto truncate pl-3 text-xs opacity-60">{c.hint}</span>
                {on && <CornerDownLeft size={13} className="shrink-0" />}
              </li>
            );
          })}
          {results.length === 0 && (
            <li className="px-3 py-6 text-center font-mono text-sm text-muted">
              {terminalCmd ? "press ↵ to run it" : `no match for "${query.trim()}" · try help`}
            </li>
          )}
        </ul>

        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t-2 border-fg bg-chip px-4 py-2 font-mono text-[11px] text-muted">
          <span>↑↓ navigate</span>
          <span>↵ run</span>
          <span>esc close</span>
          <span className="ml-auto">
            try <span className="font-bold text-fg">help</span>
          </span>
        </div>
      </motion.div>
    </div>
  );
}
