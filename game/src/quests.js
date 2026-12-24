// quests.js — the courier's story: eight tasks that walk (and ride) the player
// across every corner of the valley, in order, with a golden route to follow.

import { landmark } from "./world-data.js";

export const QUESTS = [
  {
    id: "elder", title: "The Last Letters", giver: "Elder Mara",
    text: "Speak with Elder Mara outside the Courier Hall.",
    target: { x: 720, y: 1600 }, reward: 10,
    done: "Mara presses a parcel into your hands. “For the miller, before the wind turns.”",
  },
  {
    id: "parcel", title: "Parcel for the Miller", giver: "Elder Mara",
    text: "Ride north to Windmill Hill and deliver Mara's parcel. Cinder the horse waits by the hall — press E to mount.",
    target: { x: 1220, y: 1040 }, reward: 25,
    done: "The miller trades the parcel for a sack of ember herbs — well, almost. “Gather five fresh ones in Pinewatch, courier.”",
  },
  {
    id: "herbs", title: "Ember Herbs", giver: "Miller Bram",
    text: "Gather 5 glowing ember herbs around Pinewatch Shrine (walk over them).",
    target: { x: 1980, y: 800 }, reward: 30, collect: "herb", need: 5,
    done: "Five ember herbs, warm as coals. The shrine keeper is watching you.",
  },
  {
    id: "brazier", title: "Light the Shrine", giver: "Keeper Yuna",
    text: "Use the herbs to light the shrine brazier (press E beside it).",
    target: { x: 1980, y: 760 }, reward: 30,
    done: "The brazier roars up in gold flame. Somewhere east, stone guardians stir in the Sunken Ruin.",
  },
  {
    id: "shards", title: "Shards of the Ruin", giver: "Keeper Yuna",
    text: "Cross to the Sunken Ruin and recover 3 relic shards. Guardians patrol — strike with F or a mouse click.",
    target: { x: 2660, y: 1200 }, reward: 50, collect: "shard", need: 3,
    done: "Three shards hum in your satchel, pointing south like compass needles.",
  },
  {
    id: "beacon", title: "The Beacon Tower", giver: "The Shards",
    text: "Carry the shards south to Beacon Tower and set them in the crown (press E).",
    target: { x: 2320, y: 1960 }, reward: 60,
    done: "The beacon catches — a pillar of amber light the whole valley can see. The harbor bells answer.",
  },
  {
    id: "letter", title: "Letter for the Captain", giver: "Beacon Warden",
    text: "Ride east over the stone bridge to the Harbor of Bells and give the warden's letter to Captain Lio.",
    target: { x: 3140, y: 1880 }, reward: 60,
    done: "Captain Lio reads, laughs, and rings the harbor bell three times. “Home, courier. They are waiting.”",
  },
  {
    id: "home", title: "Homecoming", giver: "Captain Lio",
    text: "Return to Emberfall Village for the Festival of Returning Light.",
    target: { x: 720, y: 1600 }, reward: 100,
    done: "Lanterns rise over Emberfall. Every road you rode glows behind you. The valley is yours to roam.",
  },
];

export function questTarget(quest) {
  return quest ? quest.target : null;
}

export function nearestLandmarkName(x, y) {
  let best = null, bestD = 1e9;
  for (const id of ["village", "windmill", "dunes", "shrine", "peaks", "ruin", "mine", "beacon", "harbor"]) {
    const l = landmark(id);
    const d = Math.hypot(x - l.x, y - l.y);
    if (d < bestD) { bestD = d; best = l; }
  }
  return bestD < 420 ? best.name : "The Open Vale";
}
