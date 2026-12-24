# Emberfall Vale — Open World Courier

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/alovin/makefun-openworld-game/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/alovin/makefun-openworld-game/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An original open-world courier adventure in the browser, entered in the
[make.fun best open world game competition](https://make.fun/c/best-open-world-game-20261224-0000).

Ride Cinder the horse across a 3600×2600 valley — Emberfall Village, Windmill
Hill, the Dune Market, Pinewatch Shrine, Frostpeak Pass, the Sunken Ruin, the
Crystal Mine, Beacon Tower and the Harbor of Bells — following a golden route
through eight quests: deliver parcels, gather ember herbs, light the shrine
and the beacon, recover relic shards from stone guardians, and carry the last
letters home. A live minimap and a full valley map (M) match the world
landmark for landmark; villagers wander, sheep graze, ducks paddle, and the
day turns golden as you ride.

## Play

Static files, no build step, no network requests:

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html` in
desktop Chrome.

- **WASD / arrows** — move (on foot or mounted)
- **E** — interact, mount / dismount Cinder
- **F / mouse click** — strike (guardians east of Pinewatch)
- **Shift** — sprint / gallop (watch stamina)
- **M** — full valley map · **mouse wheel** — zoom · **Shift+click** — waypoint

## Layout

- `game/` — the playable game (`index.html` + `src/` modules, one job each:
  world data, terrain, entities, quests, rendering, HUD, audio)
- `screenshots/` — real renders of the game (`?shot=cover|map|forest|harbor`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` via the kit's `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server

MIT licensed; all art, names and sounds are original and generated in code.
