// The rules of the challenge, with no drawing and no storage, so they are easy to check.
export const DAYS = 31, GOAL = 31, YEAR = 2027;
export const BADGES = [[20, "gold"], [10, "silver"], [5, "bronze"]];   // days in a row needed, best first
export const JOKER_MOVES = ["1 min plank", "30 squats", "1 min wall sit", "15 burpees"];

// Day of the challenge on this device: 1 to 31 in January, 0 or less before, 32 or more after.
export function today(date = new Date()) {
  const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((midnight - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
}

// Works out one player's month. Each day's target climbs evenly from the last set done to 31 on Jan 31.
// A skipped day resets the streak, but the climb restarts from the level already reached.
// The joker (player.joker is the day it was played) keeps the streak without push-ups.
export function summary(player, day) {
  const first = Math.min(DAYS, Math.max(1, player.joined || 1));
  let from = first, level = Math.min(GOAL, player.start), streak = 0, best = 0, record = 0, done = 0, total = 0, opening = 0;
  const days = [];
  for (let d = 1; d <= DAYS; d++) {
    if (d < first) { days.push({ day: d, state: "off", target: 0, reps: 0 }); continue; }
    const target = from >= DAYS ? level : Math.round(level + (GOAL - level) * (d - from) / (DAYS - from));
    const reps = player.log?.["d" + d] || 0;
    let state = "later";
    if (d <= day && (reps || player.joker === d)) {
      state = reps ? "done" : "joker"; done++; streak++; best = Math.max(best, streak); record = Math.max(record, reps); total += reps; opening ||= reps;
      if (reps && reps !== target) { from = d; level = Math.min(GOAL, reps); }
    } else if (d < day) {
      state = "missed"; streak = 0;
      level = lastDone(days, player.start); from = d;
    } else if (d === day) state = "now";
    days.push({ day: d, state, target, reps });
  }
  return { days, streak, best, record, done, total, gain: record - opening };   // gain: best set compared with the first one
}

// Badge earned with the longest streak so far. It stays even if the streak breaks later.
export const badge = streak => BADGES.find(([days]) => streak >= days)?.[1] || "";

function lastDone(days, start) {
  for (let i = days.length - 1; i >= 0; i--) if (days[i].state === "done") return Math.min(GOAL, days[i].reps);
  return Math.min(GOAL, start);
}
