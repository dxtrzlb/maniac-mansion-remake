# Maniac Mansion — Fan Remake

A browser point-and-click adventure that recreates the 1987 LucasArts classic, built from scratch in TypeScript with a hand-rolled SCUMM-style engine.

**▶ [Play it in your browser](https://dxtrzlb.github.io/maniac-mansion-remake/)**

![The kids arrive at the Edison mansion](docs/screenshot.png)

## The game

Dave's girlfriend Sandy has been kidnapped by Dr. Fred Edison. Pick two friends to bring along, get inside the mansion, and shut down the Zom-B-Matic before it's too late.

- **Classic 15-verb interface** — Push, Pull, Give, Open, Close, Read, Walk to, Pick up, Unlock, New Kid, Use, Turn on, Turn off, Fix, What is
- **Six playable kids** with unique abilities: Bernard fixes electronics, Michael develops film, Wendy decodes writing, Syd and Razor play music, Jeff... waxes things. Your party choice changes which solutions are open to you
- **Per-kid inventory and position** — switch kids mid-game with New Kid, just like the original
- **Seven rooms across four chapters**, a meteor intro cutscene, and more than one path to the ending
- **Chiptune music and sound effects** synthesized live with WebAudio (press `M` to mute)
- **Autosave** — close the tab and pick up where you left off

## Tech

- TypeScript + Vite, **zero runtime dependencies**
- Hand-rolled engine (~1,000 lines): verb grid, walkboxes, room/object/flag system, dialogue, dark-room lighting, cutscene player, save system
- Rooms and puzzles are data-driven definitions in [`src/rooms.ts`](src/rooms.ts)
- Room backgrounds are drawn in code on a 320×200 canvas; characters are [Liberated Pixel Cup](https://lpc.opengameart.org/) sprite layers composited at runtime

## Run it locally

```sh
npm install
npm run dev     # dev server with hot reload
npm run build   # production bundle in dist/
```

## Credits & legal

Character sprites are from the Liberated Pixel Cup collection via the
[Universal LPC Spritesheet Character Generator](https://github.com/sanderfrenken/Universal-LPC-Spritesheet-Character-Generator)
(CC-BY-SA 3.0 / GPL 3.0) — see [ATTRIBUTION.md](public/assets/lpc/ATTRIBUTION.md) for authors.

This is an unofficial, non-commercial fan project made out of love for the original.
*Maniac Mansion* is © Lucasfilm Games. No original assets are used.
