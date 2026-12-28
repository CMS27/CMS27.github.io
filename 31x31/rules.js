// The rules of the challenge, with no drawing and no storage, so they are easy to check.
export const DAYS = 31, GOAL = 31, YEAR = 2027;
export const BADGES = [[20, "gold"], [10, "silver"], [5, "bronze"]];   // days in a row needed, best first
export const PLAN_B = ["1 min plank", "30 squats", "1 min wall sit", "15 burpees"], PLAN_B_MAX = 3;
// Examples shown in the empty excuse box: players write their own (60 characters at most, as in the database rules).
export const EXCUSES = ["my dog ate my triceps", "mercury is in retrograde", "i pulled a muscle opening a yogurt", "my horoscope said legs only", "the floor was looking at me weirdly", "i am emotionally sore", "i did 200 yesterday, off camera", "my arms are on strike, it's january"];

// Day of the challenge on this device: 1 to 31 in January, 0 or less before, 32 or more after.
export function today(date = new Date()) {
  const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((midnight - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
}

// Works out one player's month. Each day's target climbs evenly from the last set done to 31 on Jan 31.
// A skipped day resets the streak, but the climb restarts from the level already reached.
// The joker (player.joker is the day it was played) is a day off, and plan B (player.swap.d5 = "30 squats")
// is another exercise. Both keep the streak.
export function summary(player, day) {
  const first = Math.min(DAYS, Math.max(1, player.joined || 1));
  let from = first, level = Math.min(GOAL, player.start), streak = 0, best = 0, record = 0, done = 0, total = 0, opening = 0;
  const days = [];
  for (let d = 1; d <= DAYS; d++) {
    if (d < first) { days.push({ day: d, state: "off", target: 0, reps: 0 }); continue; }
    const target = from >= DAYS ? level : Math.round(level + (GOAL - level) * (d - from) / (DAYS - from));
    const reps = player.log?.["d" + d] || 0;
    let state = "later";
    const swap = player.swap?.["d" + d];
    if (d <= day && (reps || swap || player.joker === d)) {
      state = reps ? "done" : swap ? "planb" : "joker"; done++; streak++; best = Math.max(best, streak); record = Math.max(record, reps); total += reps; opening ||= reps;
      if (reps && reps !== target) { from = d; level = Math.min(GOAL, reps); }
    } else if (d < day) {
      state = "missed"; streak = 0;
      level = lastDone(days, player.start); from = d;
    } else if (d === day) state = "now";
    days.push({ day: d, state, target, reps });
  }
  return {
    days, streak, best, record, done, total,
    gain: record - opening,                                                                  // best set compared with the first one
    planB: days.filter(d => d.state === "planb").length,
    clown: days[day - 2]?.state === "missed" && days[day - 1]?.state === "now",              // skipped yesterday: clown nose until the next set
  };
}

// The benchmark: a bot that does the same set every single day, with no joker and no plan B.
// He only lives here, not on the scoreboard's server, and his push-ups don't feed the coach.
export const RIVAL = "lebron", RIVAL_REPS = 15;
export const rival = { name: "LEBRON BOT", avatar: "lebron", start: RIVAL_REPS, joined: 1, log: Object.fromEntries(Array.from({ length: DAYS }, (_, i) => ["d" + (i + 1), RIVAL_REPS])) };

// How big the coach is, from 0 (ripped) to 1 (absurd), in 8 steps. He grows with the group's push-ups per player,
// and reaches full size when that average hits 450, around January 27 for a player who started at 6.
export const coachBulk = all => all.length ? Math.min(8, Math.floor(all.reduce((sum, s) => sum + s.total, 0) / all.length / 450 * 8)) / 8 : 0;

// Badge earned with the longest streak so far. It stays even if the streak breaks later.
export const badge = streak => BADGES.find(([days]) => streak >= days)?.[1] || "";

function lastDone(days, start) {
  for (let i = days.length - 1; i >= 0; i--) if (days[i].state === "done") return Math.min(GOAL, days[i].reps);
  return Math.min(GOAL, start);
}
