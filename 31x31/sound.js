// Small retro beeps, made on the fly. Browsers only allow sound after a click, which suits this game.
let audio, on = true;
try { on = localStorage.getItem("31x31-sound") !== "off"; } catch (e) {}

export const soundOn = () => on;
export function setSound(value) { on = value; try { localStorage.setItem("31x31-sound", on ? "on" : "off"); } catch (e) {} }

function note(freq, at, length, volume = .05) {
  if (!on) return;
  try {
    audio ||= new AudioContext();
    const start = audio.currentTime + at, tone = audio.createOscillator(), gain = audio.createGain();
    tone.type = "square"; tone.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start); gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    tone.connect(gain).connect(audio.destination); tone.start(start); tone.stop(start + length);
  } catch (e) {}
}
export const click = () => note(520, 0, .05, .03);
export const push = i => note(200 + i * 18, 0, .09);
export const win = goal => (goal ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 659, 784, 1047]).forEach((f, i) => note(f, i * .11, .22));
