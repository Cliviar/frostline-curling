# Frostline Curling

An original, offline browser curling game built for the make.fun
`best-curling-game-20261228-2125` bounty.

Four ends against an AI opponent (Gold): draw, guard and take-out shots,
curl physics, sweeping that extends glide and reduces curl, hammer
rotation, scoring and extra ends on a tie. Original alpine art and
WebAudio sound; no network, build step or dependencies.

## Play

Open `game/index.html` in a desktop browser, or serve locally:

```sh
node serve.ts
# http://localhost:8080
```

Click the ice to aim, Enter throws, hold Space to sweep, H for help.

## Entry build

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes the dossier (`out/dossier.json`) from `game/` and
`screenshots/` (see `shots.json`).
