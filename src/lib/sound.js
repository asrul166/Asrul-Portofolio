import { useSyncExternalStore } from "react";

// Efek suara 8-bit, disintesis langsung dengan Web Audio (tanpa file audio).
// Mati secara default; pilihan pengunjung disimpan di localStorage seperti tema.
// Nada-nadanya diambil dari C-mayor pentatonik, sama dengan soundtrack video showreel.

const KEY = "sound";
const EVENT = "app:sound";
const MUSIC_SRC = "/audio/chiptune.mp3";

let enabled = (() => {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
})();

let ctx = null;
let master = null;
let music = null; // HTMLAudioElement, dibuat saat pertama diputar
let musicPlaying = false;

const emit = () => window.dispatchEvent(new Event(EVENT));

// AudioContext baru boleh berbunyi setelah ada interaksi pengguna, jadi dibuat/di-resume
// hanya dari klik atau tombol keyboard.
function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

// Hanya bunyi kalau konteksnya sudah jalan. Kalau masih "suspended", currentTime tidak maju
// dan semua bunyi yang dijadwalkan akan meledak bersamaan begitu konteksnya aktif.
const ready = () => enabled && ctx && ctx.state === "running";

function tone(freq, dur, { type = "square", vol = 0.3, at = 0, to = null } = {}) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// C5 D5 E5 G5 A5 C6 D6 E6
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88];

const sounds = {
  hover: () => tone(hz(96), 0.03, { vol: 0.05 }),
  click: () => {
    tone(hz(79), 0.04, { vol: 0.14 });
    tone(hz(86), 0.07, { vol: 0.14, at: 0.04 });
  },
  type: () => tone(hz([96, 98, 93][Math.floor(Math.random() * 3)]), 0.018, { vol: 0.05 }),
  pop: (i = 0) => {
    const f = hz(PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length]);
    tone(f * 0.7, 0.09, { vol: 0.18, to: f });
  },
  coin: () => {
    tone(hz(88), 0.06, { vol: 0.14 });
    tone(hz(96), 0.28, { vol: 0.14, at: 0.06 });
  },
  powerup: () => [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => tone(hz(m), 0.06, { vol: 0.13, at: i * 0.035 })),
  off: () => [84, 79, 76, 72].forEach((m, i) => tone(hz(m), 0.06, { vol: 0.12, at: i * 0.045 })),
  error: () => tone(110, 0.22, { type: "sawtooth", vol: 0.12, to: 70 }),
};

/** play.click(), play.pop(3), ... Tidak melakukan apa-apa kalau suara mati. */
export const play = Object.fromEntries(
  Object.entries(sounds).map(([name, fn]) => [name, (...args) => ready() && fn(...args)])
);

export function setSound(on) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // mode privat: tetap berlaku sampai halaman ditutup
  }
  if (on) {
    const c = unlock();
    // dipanggil dari klik, jadi resume() langsung berhasil; bunyikan konfirmasi setelahnya
    c?.resume().then(() => play.powerup()).catch(() => {});
  } else {
    stopMusic();
  }
  emit();
}

export function toggleSound() {
  if (enabled) {
    // bunyi "mati" dulu, baru disenyapkan
    play.off();
    setSound(false);
  } else {
    setSound(true);
  }
}

// ---------- musik chiptune (easter egg) ----------

export function playMusic() {
  if (!enabled) setSound(true);
  if (!music) {
    music = new Audio(MUSIC_SRC);
    music.volume = 0.55;
    music.addEventListener("ended", () => {
      musicPlaying = false;
      emit();
    });
  }
  music.currentTime = 0;
  music
    .play()
    .then(() => {
      musicPlaying = true;
      emit();
    })
    .catch(() => {});
}

export function stopMusic() {
  if (!music || !musicPlaying) return;
  music.pause();
  musicPlaying = false;
  emit();
}

// ---------- hooks ----------

function subscribe(cb) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export const useSound = () => useSyncExternalStore(subscribe, () => enabled, () => false);
export const useMusicPlaying = () => useSyncExternalStore(subscribe, () => musicPlaying, () => false);

// ---------- bunyi otomatis untuk semua tombol & link ----------

const INTERACTIVE = 'a[href], button, [role="option"], summary';

/**
 * Pasang sekali (di App). Klik pada tombol/link berbunyi "click", hover (mouse saja) berbunyi
 * "hover". Elemen di dalam [data-sound="none"] dilewati, misalnya tombol suara itu sendiri.
 */
export function installSoundEvents() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let lastHover = null;
  let lastHoverAt = 0;

  // pengunjung yang dulu menyalakan suara: aktifkan konteks pada interaksi pertama
  const wake = () => enabled && unlock();

  const onClick = (e) => {
    const el = e.target.closest?.(INTERACTIVE);
    if (!el || el.closest('[data-sound="none"]')) return;
    play.click();
  };

  const onOver = (e) => {
    if (!fine.matches) return;
    const el = e.target.closest?.(INTERACTIVE) ?? null;
    if (el === lastHover) return;
    lastHover = el;
    if (!el || el.closest('[data-sound="none"]')) return;
    const now = performance.now();
    if (now - lastHoverAt < 60) return;
    lastHoverAt = now;
    play.hover();
  };

  document.addEventListener("pointerdown", wake, true);
  document.addEventListener("keydown", wake, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("pointerover", onOver, true);
  return () => {
    document.removeEventListener("pointerdown", wake, true);
    document.removeEventListener("keydown", wake, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("pointerover", onOver, true);
  };
}
