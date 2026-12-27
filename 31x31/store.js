import { firebaseConfig } from "./config.js";

const KEY = "31x31-demo";

// Both stores offer the same three things: my id, watch(callback), and save(changes to my player).
export const connect = () => firebaseConfig ? connectFirebase() : connectDemo();

async function connectFirebase() {
  const at = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  const [{ initializeApp }, auth, db] = await Promise.all([import(at + "app.js"), import(at + "auth.js"), import(at + "database.js")]);
  const app = initializeApp(firebaseConfig);
  const { user } = await auth.signInAnonymously(auth.getAuth(app));
  const root = db.getDatabase(app), mine = "players/" + user.uid;
  return {
    demo: false, me: user.uid,
    watch: (show, fail) => db.onValue(db.ref(root, "players"), snap => show(snap.val() || {}), fail),
    save: changes => db.update(db.ref(root, mine), changes),
  };
}

async function connectDemo() {
  let players;
  try { players = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  players ||= demoPlayers();
  let show = () => {};
  return {
    demo: true, me: "me",
    watch: callback => { show = callback; show(players); },
    save: async changes => {
      const mine = players.me ||= { log: {} };
      for (const [path, value] of Object.entries(changes)) {
        const [key, sub] = path.split("/");
        if (!sub) mine[key] = value;
        else { mine[key] ||= {}; if (value === null) delete mine[key][sub]; else mine[key][sub] = value; }
      }
      localStorage.setItem(KEY, JSON.stringify(players));
      show(players);
    },
  };
}

function demoPlayers() {
  const make = (name, avatar, start, skipped) => {
    const log = {};
    for (let d = 1; d <= 31; d++) if (!skipped.includes(d)) log["d" + d] = Math.round(start + (31 - start) * (d - 1) / 30);
    return { name, avatar, start, joined: 1, log };
  };
  return { a: make("DEMO 1", "specs", 8, [4, 9]), b: make("DEMO 2", "cap", 12, []), c: make("DEMO 3", "bike", 6, [2, 3, 7, 11]), d: make("DEMO 4", "nose", 10, [6]) };
}
