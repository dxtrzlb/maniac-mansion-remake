import { Game } from './game';
import { items, KIDS, rooms, START_ENTRY, START_ROOM } from './rooms';

async function boot() {
  const canvas = document.getElementById('game') as HTMLCanvasElement;

  const layerNames = [...new Set(KIDS.flatMap((k) => k.layers))];
  const assets: Record<string, HTMLImageElement> = {};
  await Promise.all(
    layerNames.map(
      (name) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            assets[name] = img;
            resolve();
          };
          img.onerror = () => reject(new Error(`failed to load sprite: ${name}`));
          img.src = `${import.meta.env.BASE_URL}assets/lpc/${name}.png`;
        }),
    ),
  );

  const game = new Game(canvas, rooms, items, KIDS, START_ROOM, START_ENTRY, assets);
  if (import.meta.env.DEV) (window as { __game?: Game }).__game = game;

  let last = performance.now();
  function loop(now: number) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    game.update(dt);
    game.draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

boot();
