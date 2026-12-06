import { projects } from "../data/projects";
import { EMAIL, GITHUB } from "../data/site";
import { openShowreel } from "./showreel";
import { playMusic, setSound, stopMusic } from "./sound";
import { toggleTheme } from "./theme";

// Perintah "terminal" di command palette. Ketik namanya persis lalu Enter.
// Tiap perintah mengembalikan { out: [baris teks], then?: fungsi, close?: true }.
// Tambah perintah baru di sini; `help` otomatis menampilkannya (kecuali yang `hidden`).

const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Makassar",
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const terminal = {
  help: {
    about: "list terminal commands",
    run: () => ({
      out: [
        "available commands:",
        ...Object.entries(terminal)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => `  ${name.padEnd(17)}${c.about}`),
        "psst: there's also a cheat code ↑↑↓↓←→←→ B A",
      ],
    }),
  },
  whoami: {
    about: "who is this guy",
    run: () => ({ out: ["asrul said — programmer from bantaeng, based in makassar.", "builds web, mobile & ERP things. open to freelance."] }),
  },
  ls: {
    about: "list projects",
    run: () => ({ out: projects.map((p) => `  ${p.status === "done" ? "✓" : "…"} ${p.title}`) }),
  },
  date: {
    about: "time in Makassar",
    run: () => ({ out: [`${clock.format(new Date())} WITA`] }),
  },
  contact: {
    about: "how to reach me",
    run: () => ({ out: [`mail    ${EMAIL}`, `github  ${GITHUB.label}`] }),
  },
  showreel: {
    about: "watch the 28s video",
    run: () => ({ out: ["▶ loading showreel.mp4…"], then: openShowreel, close: true }),
  },
  "play music": {
    about: "8-bit soundtrack",
    run: () => {
      playMusic();
      return { out: ["♪ now playing: asrul.chip (0:29)", "type `stop music` to stop"] };
    },
  },
  "stop music": {
    about: "silence",
    run: () => {
      stopMusic();
      return { out: ["■ stopped"] };
    },
  },
  "sound on": {
    about: "8-bit click & hover sounds",
    run: () => {
      setSound(true);
      return { out: ["🔊 sound effects on"] };
    },
  },
  "sound off": {
    about: "mute everything",
    run: () => {
      setSound(false);
      return { out: ["🔇 sound effects off"] };
    },
  },
  theme: {
    about: "dark / light",
    run: () => {
      toggleTheme();
      return { out: ["theme switched"] };
    },
  },
  "sudo hire asrul": {
    about: "you know you want to",
    run: () => ({ out: ["[sudo] password for recruiter: ********", "permission granted ✓ redirecting to contact…"], then: go("contact"), close: true }),
  },
  clear: { about: "clear the screen", run: () => ({ out: [], clear: true }) },
  exit: { about: "close terminal", run: () => ({ out: [], close: true }) },

  // tersembunyi dari `help`
  "rm -rf /": { hidden: true, run: () => ({ out: ["nice try. this portfolio is read-only 😄"] }) },
  sudo: { hidden: true, run: () => ({ out: ["usage: sudo hire asrul"] }) },
  vim: { hidden: true, run: () => ({ out: ["you're stuck now. just kidding — press esc."] }) },
  hello: { hidden: true, run: () => ({ out: ["hi there 👋  type `help` to look around"] }) },
};

/** Cari perintah yang namanya persis sama (huruf besar/kecil diabaikan). */
export const findCommand = (input) => terminal[input.trim().toLowerCase().replace(/\s+/g, " ")];
