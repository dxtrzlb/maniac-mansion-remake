import { GameAudio } from './audio';

export type VerbId =
  | 'push' | 'pull' | 'give' | 'open' | 'close' | 'read'
  | 'walk' | 'pickup' | 'whatis' | 'unlock' | 'newkid'
  | 'use' | 'turnon' | 'turnoff' | 'fix';

export interface Api {
  say(text: string): void;
  pickUp(itemId: string): void;
  has(itemId: string): boolean;
  flag(name: string): boolean;
  setFlag(name: string, value?: boolean): void;
  goTo(roomId: string, entry: { x: number; y: number }): void;
  room(): string;
  kid(): string;
  sfx(name: Parameters<GameAudio['sfx']>[0]): void;
}

export interface RoomObject {
  id: string;
  name: string;
  rect: { x: number; y: number; w: number; h: number };
  walkTo?: { x: number; y: number };
  visible?: (api: Api) => boolean;
  onVerb?: (verb: VerbId, api: Api) => boolean | void;
}

export interface Room {
  id: string;
  walk: { x1: number; x2: number; y1: number; y2: number };
  draw: (ctx: CanvasRenderingContext2D, api: Api) => void;
  objects: RoomObject[];
}

export interface Item {
  id: string;
  name: string;
  onVerb?: (verb: VerbId, api: Api) => boolean | void;
}

export interface KidDef {
  id: string;
  name: string;
  tagline: string;
  talkColor: string;
  layers: string[];
  ability?: string;
}

type Dir = 'up' | 'left' | 'down' | 'right';
type Phase = 'intro' | 'title' | 'select' | 'play';

interface KidState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  roomId: string;
  dir: Dir;
  inventory: string[];
}

const SCALE = 3;
const SCENE_H = 144;
const WALK_SPEED = 70;
const KID_SCALE = 0.6;
const DIR_ROW: Record<Dir, number> = { up: 8, left: 9, down: 10, right: 11 };
const SAVE_KEY = 'maniac-mansion-save-v1';
const INTRO_BEAT_MS = 5400;

const MUSIC_BY_ROOM: Record<string, Parameters<GameAudio['music']>[0]> = {
  frontyard: 'night',
  foyer: 'mansion',
  living: 'mansion',
  kitchen: 'mansion',
  hall: 'mansion',
  bedroom: 'mansion',
  bathroom: 'mansion',
  cellar: 'cellar',
  lab: 'lab',
};

const VERB_COLUMNS: [VerbId, string][][] = [
  [['push', 'Push'], ['pull', 'Pull'], ['give', 'Give'], ['open', 'Open'], ['close', 'Close']],
  [['read', 'Read'], ['walk', 'Walk to'], ['pickup', 'Pick up'], ['unlock', 'Unlock'], ['newkid', 'New Kid']],
  [['use', 'Use'], ['turnon', 'Turn on'], ['turnoff', 'Turn off'], ['fix', 'Fix'], ['whatis', 'What is']],
];
const VERB_COL_X = [6, 76, 146];
const VERB_COL_W = 66;
const VERB_ROW_Y = 156;
const VERB_ROW_H = 8;
const INV_X = 216;
const INV_W = 100;

const CELL_W = 92;
const CELL_H = 62;
const CELL_X0 = 16;
const CELL_Y0 = 32;

const DEFAULT_RESPONSES: Partial<Record<VerbId, string>> = {
  push: "It won't budge.",
  pull: "I can't pull that.",
  give: 'To whom?',
  open: "It doesn't open.",
  close: "That doesn't close.",
  read: "There's nothing to read.",
  pickup: "I can't pick that up.",
  unlock: "It's not locked.",
  use: "I can't use that.",
  turnon: "I can't turn that on.",
  turnoff: "I can't turn that off.",
  fix: "It doesn't need fixing.",
};

const INTRO_TEXT = [
  'Twenty years ago, a meteor struck near the old Edison place.',
  'It was no ordinary rock. It was ALIVE — and it had plans.',
  'It crept into the mind of Dr. Fred Edison and made him its servant.',
  "Last night it took Dave's girlfriend, Sandy. Tonight, Dave goes in.",
];

interface PendingAction {
  objectId: string;
  verb: VerbId;
}

export class Game {
  private ctx: CanvasRenderingContext2D;
  private rooms: Record<string, Room>;
  private items: Record<string, Item>;
  private kids: KidDef[];
  private assets: Record<string, HTMLImageElement>;
  private startEntry: { x: number; y: number };
  private startRoom: string;
  private audio = new GameAudio();
  private audioReady = false;

  private phase: Phase;
  private hasSave: boolean;
  private introBeat = 0;
  private introBeatAt = performance.now();
  private stars: { x: number; y: number }[] = [];
  private selected = new Set<string>();
  private party: string[] = [];
  private current = 'dave';
  private kidStates: Record<string, KidState> = {};
  private flags: Record<string, boolean> = {};
  private pending: PendingAction | null = null;
  private selectedVerb: VerbId = 'walk';
  private speech: { kidId: string; text: string; until: number } | null = null;
  private mouse = { x: 0, y: 0 };
  private walkTime = 0;
  api: Api;

  constructor(
    canvas: HTMLCanvasElement,
    rooms: Record<string, Room>,
    items: Record<string, Item>,
    kids: KidDef[],
    startRoom: string,
    entry: { x: number; y: number },
    assets: Record<string, HTMLImageElement>,
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.rooms = rooms;
    this.items = items;
    this.kids = kids;
    this.assets = assets;
    this.startRoom = startRoom;
    this.startEntry = entry;

    for (let i = 0; i < 60; i++) this.stars.push({ x: Math.random() * 320, y: Math.random() * 96 });

    this.hasSave = this.saveExists();
    this.phase = this.hasSave ? 'title' : 'intro';

    this.api = {
      say: (text) => this.say(text),
      pickUp: (id) => {
        const inv = this.kidStates[this.current].inventory;
        if (!inv.includes(id)) inv.push(id);
        this.audio.sfx('pickup');
      },
      has: (id) => this.kidStates[this.current].inventory.includes(id),
      flag: (name) => !!this.flags[name],
      setFlag: (name, value = true) => {
        this.flags[name] = value;
      },
      goTo: (roomId, e) => {
        const k = this.kidStates[this.current];
        k.roomId = roomId;
        k.x = k.tx = e.x;
        k.y = k.ty = e.y;
        this.pending = null;
        this.selectedVerb = 'walk';
        this.audio.sfx('door');
        this.updateMusic();
      },
      room: () => this.kidStates[this.current].roomId,
      kid: () => this.current,
      sfx: (name) => this.audio.sfx(name),
    };

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) * (canvas.width / r.width)) / SCALE;
      this.mouse.y = ((e.clientY - r.top) * (canvas.height / r.height)) / SCALE;
    });
    canvas.addEventListener('click', () => this.onClick());
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') this.audio.toggleMute();
    });
  }

  private kidDef(id: string): KidDef {
    return this.kids.find((k) => k.id === id)!;
  }

  private get room(): Room {
    return this.rooms[this.kidStates[this.current].roomId];
  }

  private say(text: string) {
    this.speech = { kidId: this.current, text, until: performance.now() + 1400 + text.length * 45 };
  }

  private updateMusic() {
    if (this.flags['gameWon']) return this.audio.music('win');
    if (this.phase === 'intro' || this.phase === 'title') return this.audio.music('night');
    if (this.phase === 'select') return this.audio.music('mansion');
    this.audio.music(MUSIC_BY_ROOM[this.kidStates[this.current].roomId] ?? 'mansion');
  }

  // ---- save / load ----
  private saveExists(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      return d && d.v === 1 && !d.flags?.gameWon;
    } catch {
      return false;
    }
  }

  private save() {
    if (this.phase !== 'play') return;
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({ v: 1, party: this.party, current: this.current, flags: this.flags, kids: this.kidStates }),
      );
    } catch {
      /* storage unavailable */
    }
  }

  private clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    this.hasSave = false;
  }

  private load(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || d.v !== 1 || d.flags?.gameWon) return false;
      this.party = d.party;
      this.current = d.current;
      this.flags = d.flags;
      this.kidStates = d.kids;
      this.phase = 'play';
      this.updateMusic();
      return true;
    } catch {
      return false;
    }
  }

  private visibleObjects(): RoomObject[] {
    return this.room.objects.filter((o) => !o.visible || o.visible(this.api));
  }

  private objectAt(x: number, y: number): RoomObject | null {
    const objs = this.visibleObjects();
    for (let i = objs.length - 1; i >= 0; i--) {
      const { rect } = objs[i];
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return objs[i];
    }
    return null;
  }

  private verbAt(x: number, y: number): VerbId | null {
    for (let c = 0; c < 3; c++) {
      if (x < VERB_COL_X[c] || x > VERB_COL_X[c] + VERB_COL_W) continue;
      for (let r = 0; r < 5; r++) {
        const y0 = VERB_ROW_Y + r * VERB_ROW_H;
        if (y >= y0 && y < y0 + VERB_ROW_H) return VERB_COLUMNS[c][r][0];
      }
    }
    return null;
  }

  private itemAt(x: number, y: number): Item | null {
    if (x < INV_X || x > INV_X + INV_W) return null;
    const inv = this.kidStates[this.current].inventory;
    for (let i = 0; i < inv.length; i++) {
      const y0 = VERB_ROW_Y + i * VERB_ROW_H;
      if (y >= y0 && y < y0 + VERB_ROW_H) return this.items[inv[i]];
    }
    return null;
  }

  private verbLabel(verb: VerbId): string {
    for (const col of VERB_COLUMNS) for (const [id, label] of col) if (id === verb) return label;
    return '';
  }

  private selectCellAt(x: number, y: number): string | null {
    const roster = this.kids.filter((k) => k.id !== 'dave');
    for (let i = 0; i < roster.length; i++) {
      const cx = CELL_X0 + (i % 3) * (CELL_W + 4);
      const cy = CELL_Y0 + Math.floor(i / 3) * (CELL_H + 4);
      if (x >= cx && x <= cx + CELL_W && y >= cy && y <= cy + CELL_H) return roster[i].id;
    }
    return null;
  }

  private muteHit(x: number, y: number): boolean {
    return x >= 302 && x <= 318 && y >= 1 && y <= 13;
  }

  private startGame() {
    this.party = ['dave', ...this.selected];
    this.party.forEach((id, i) => {
      const x = this.startEntry.x + (i - 1) * 20;
      this.kidStates[id] = {
        x,
        y: this.startEntry.y,
        tx: x,
        ty: this.startEntry.y,
        roomId: this.startRoom,
        dir: 'right',
        inventory: [],
      };
    });
    this.current = 'dave';
    this.flags = {};
    this.phase = 'play';
    this.updateMusic();
    this.save();
    this.say("That's the old Edison mansion. Sandy's in there somewhere...");
  }

  private advanceIntro() {
    this.introBeat++;
    this.introBeatAt = performance.now();
    if (this.introBeat >= INTRO_TEXT.length) {
      this.phase = 'title';
      this.updateMusic();
    }
  }

  private onClick() {
    if (!this.audioReady) {
      this.audio.resume();
      this.audioReady = true;
      this.updateMusic();
    }
    const { x, y } = this.mouse;

    if (this.muteHit(x, y)) {
      this.audio.toggleMute();
      return;
    }

    if (this.phase === 'intro') {
      this.audio.sfx('click');
      this.advanceIntro();
      return;
    }

    if (this.phase === 'title') {
      this.audio.sfx('click');
      if (this.hasSave) {
        // Continue button
        if (x >= 96 && x <= 224 && y >= 120 && y <= 134) {
          this.load();
          return;
        }
        // New Game button
        if (x >= 96 && x <= 224 && y >= 140 && y <= 154) {
          this.clearSave();
          this.phase = 'select';
          this.updateMusic();
          return;
        }
        return;
      }
      this.phase = 'select';
      this.updateMusic();
      return;
    }

    if (this.phase === 'play' && this.flags['gameWon']) {
      this.clearSave();
      location.reload();
      return;
    }

    if (this.phase === 'select') {
      const kidId = this.selectCellAt(x, y);
      if (kidId) {
        this.audio.sfx('click');
        if (this.selected.has(kidId)) this.selected.delete(kidId);
        else if (this.selected.size < 2) this.selected.add(kidId);
        return;
      }
      if (this.selected.size === 2 && x >= 120 && x <= 200 && y >= 168 && y <= 188) this.startGame();
      return;
    }

    const verb = this.verbAt(x, y);
    if (verb) {
      this.audio.sfx('click');
      if (verb === 'newkid') {
        const idx = (this.party.indexOf(this.current) + 1) % this.party.length;
        this.current = this.party[idx];
        this.pending = null;
        this.selectedVerb = 'walk';
        this.updateMusic();
        return;
      }
      this.selectedVerb = verb;
      return;
    }

    const item = this.itemAt(x, y);
    if (item) {
      const handled = item.onVerb?.(this.selectedVerb, this.api);
      if (!handled) {
        if (this.selectedVerb === 'whatis') this.say(`That's the ${item.name}.`);
        else {
          const line = DEFAULT_RESPONSES[this.selectedVerb];
          if (line) this.say(line);
        }
      }
      this.selectedVerb = 'walk';
      this.save();
      return;
    }

    if (y < SCENE_H) {
      const obj = this.objectAt(x, y);
      if (obj) {
        if (this.selectedVerb === 'whatis') {
          this.execute(obj, 'whatis');
          this.selectedVerb = 'walk';
          return;
        }
        this.pending = { objectId: obj.id, verb: this.selectedVerb };
        const target = obj.walkTo ?? { x: obj.rect.x + obj.rect.w / 2, y: this.kidStates[this.current].y };
        this.setTarget(target.x, target.y);
      } else {
        this.pending = null;
        this.selectedVerb = 'walk';
        this.setTarget(x, y);
      }
    }
  }

  private setTarget(x: number, y: number) {
    const w = this.room.walk;
    const k = this.kidStates[this.current];
    k.tx = Math.max(w.x1, Math.min(w.x2, x));
    k.ty = Math.max(w.y1, Math.min(w.y2, y));
  }

  private execute(obj: RoomObject, verb: VerbId) {
    const wasWon = this.flags['gameWon'];
    const handled = obj.onVerb?.(verb, this.api);
    if (!wasWon && this.flags['gameWon']) {
      this.audio.sfx('win');
      this.updateMusic();
    }
    this.save();
    if (handled) return;
    if (verb === 'whatis') {
      this.say(`That's the ${obj.name}.`);
      return;
    }
    const line = DEFAULT_RESPONSES[verb];
    if (line) this.say(line);
  }

  update(dt: number) {
    const now = performance.now();
    if (this.phase === 'intro') {
      if (now - this.introBeatAt > INTRO_BEAT_MS) this.advanceIntro();
      return;
    }
    if (this.phase !== 'play') return;
    const k = this.kidStates[this.current];
    const dx = k.tx - k.x;
    const dy = k.ty - k.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const step = Math.min(dist, WALK_SPEED * dt);
      k.x += (dx / dist) * step;
      k.y += (dy / dist) * step;
      k.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      this.walkTime += dt;
    } else if (this.pending) {
      const obj = this.visibleObjects().find((o) => o.id === this.pending!.objectId);
      const verb = this.pending.verb;
      this.pending = null;
      this.selectedVerb = 'walk';
      if (obj) this.execute(obj, verb);
    }
    if (this.speech && now > this.speech.until) this.speech = null;
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(SCALE, SCALE);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 320, 200);
    ctx.font = '7px "Courier New", monospace';
    ctx.textBaseline = 'top';

    if (this.phase === 'intro') this.drawIntro(ctx);
    else if (this.phase === 'title') this.drawTitle(ctx);
    else if (this.phase === 'select') this.drawSelect(ctx);
    else if (this.flags['gameWon']) this.drawEnd(ctx);
    else this.drawPlay(ctx);

    this.drawMute(ctx);
    ctx.restore();
  }

  private drawMute(ctx: CanvasRenderingContext2D) {
    const x = 302;
    const y = 2;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x, y, 16, 11);
    ctx.fillStyle = this.audio.muted ? '#775555' : '#66ddaa';
    ctx.fillRect(x + 2, y + 4, 3, 3);
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + 8, y + 2);
    ctx.lineTo(x + 8, y + 9);
    ctx.lineTo(x + 5, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = this.audio.muted ? '#cc5555' : '#66ddaa';
    ctx.lineWidth = 1;
    if (this.audio.muted) {
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 3);
      ctx.lineTo(x + 14, y + 8);
      ctx.moveTo(x + 14, y + 3);
      ctx.lineTo(x + 10, y + 8);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x + 9, y + 5.5, 3, -0.9, 0.9);
      ctx.stroke();
    }
  }

  private drawIntro(ctx: CanvasRenderingContext2D) {
    const t = Math.min(1, (performance.now() - this.introBeatAt) / INTRO_BEAT_MS);
    ctx.fillStyle = '#05050f';
    ctx.fillRect(0, 0, 320, 200);
    // stars
    ctx.fillStyle = '#ccccff';
    for (const s of this.stars) if (s.y < 96) ctx.fillRect(s.x, s.y, 1, 1);

    // hill + mansion silhouette
    ctx.fillStyle = '#0c0c18';
    ctx.beginPath();
    ctx.moveTo(0, 116);
    ctx.quadraticCurveTo(160, 84, 320, 116);
    ctx.lineTo(320, 144);
    ctx.lineTo(0, 144);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111124';
    ctx.fillRect(132, 92, 56, 26);
    ctx.beginPath();
    ctx.moveTo(128, 92);
    ctx.lineTo(160, 78);
    ctx.lineTo(192, 92);
    ctx.closePath();
    ctx.fill();

    if (this.introBeat === 0) {
      // meteor streaking toward the hill
      const mx = 300 - t * 180;
      const my = 10 + t * 96;
      ctx.strokeStyle = 'rgba(255,180,80,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx + 24, my - 13);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.fillStyle = '#ffcc55';
      ctx.beginPath();
      ctx.arc(mx, my, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffcc';
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.introBeat === 1) {
      // purple glow embedded in the hill
      const pulse = 0.4 + Math.sin(performance.now() / 200) * 0.2;
      const grad = ctx.createRadialGradient(160, 116, 2, 160, 116, 60);
      grad.addColorStop(0, `rgba(200,80,255,${pulse})`);
      grad.addColorStop(1, 'rgba(200,80,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 60, 320, 84);
      ctx.fillStyle = '#aa55dd';
      ctx.beginPath();
      ctx.arc(160, 116, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.introBeat === 2) {
      // lit window with Dr. Fred silhouette
      ctx.fillStyle = '#ffcc44';
      ctx.fillRect(150, 98, 12, 14);
      ctx.fillStyle = '#111124';
      ctx.fillRect(153, 101, 6, 11);
      ctx.fillStyle = '#000000';
      ctx.fillRect(154, 100, 4, 4);
    } else {
      // Sandy missing poster
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(126, 40, 68, 60);
      ctx.fillStyle = '#222222';
      ctx.textAlign = 'center';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('MISSING', 160, 45);
      ctx.fillStyle = '#cc4488';
      ctx.fillRect(150, 56, 20, 22);
      ctx.fillStyle = '#eeb88a';
      ctx.fillRect(154, 58, 12, 12);
      ctx.fillStyle = '#222222';
      ctx.font = '7px "Courier New", monospace';
      ctx.fillText('SANDY', 160, 84);
      ctx.textAlign = 'left';
    }

    // caption box
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 150, 320, 44);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '8px "Courier New", monospace';
    this.wrapText(ctx, INTRO_TEXT[this.introBeat], 160, 158, 280, 10);
    ctx.fillStyle = '#666688';
    ctx.font = '6px "Courier New", monospace';
    ctx.fillText('click to continue  ·  skip', 160, 186);
    ctx.textAlign = 'left';
  }

  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    y: number,
    maxW: number,
    lineH: number,
  ) {
    const words = text.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else line = test;
    }
    lines.push(line);
    let ty = y;
    for (const l of lines) {
      ctx.fillText(l, cx, ty);
      ty += lineH;
    }
  }

  private drawTitle(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#0a0a20';
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = '#ccccff';
    for (const s of this.stars) if (s.y < 40) ctx.fillRect(s.x, s.y, 1, 1);
    ctx.fillStyle = '#ff55ff';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MANIAC MANSION', 160, 52);
    ctx.font = '8px "Courier New", monospace';
    ctx.fillStyle = '#aaaaff';
    ctx.fillText('A Fan Remake', 160, 88);

    if (this.hasSave) {
      const cont = this.mouse.y >= 120 && this.mouse.y <= 134 && this.mouse.x >= 96 && this.mouse.x <= 224;
      const neu = this.mouse.y >= 140 && this.mouse.y <= 154 && this.mouse.x >= 96 && this.mouse.x <= 224;
      ctx.fillStyle = cont ? '#55ff55' : '#227722';
      ctx.fillRect(96, 120, 128, 14);
      ctx.fillStyle = neu ? '#ffffff' : '#444466';
      ctx.fillRect(96, 140, 128, 14);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('CONTINUE', 160, 123);
      ctx.fillText('NEW GAME', 160, 143);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Click to start', 160, 128);
    }
    ctx.fillStyle = '#555577';
    ctx.font = '6px "Courier New", monospace';
    ctx.fillText('Unofficial fan project. Maniac Mansion © Lucasfilm Games.', 160, 190);
    ctx.textAlign = 'left';
  }

  private drawEnd(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#0a0a20';
    ctx.fillRect(0, 0, 320, 200);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#55ff55';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText('SANDY IS SAFE!', 160, 52);
    ctx.fillStyle = '#ff55ff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('THE END', 160, 86);
    ctx.font = '8px "Courier New", monospace';
    ctx.fillStyle = '#aaaaff';
    ctx.fillText('The Zom-B-Matic is toast. Dr. Fred is sulking.', 160, 112);
    ctx.fillText('The meteor has been grounded. Probably.', 160, 124);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Click to play again', 160, 152);
    ctx.fillStyle = '#555577';
    ctx.font = '6px "Courier New", monospace';
    ctx.fillText('A fan remake. Maniac Mansion © Lucasfilm Games.', 160, 182);
    ctx.textAlign = 'left';
  }

  private drawKidSprite(
    ctx: CanvasRenderingContext2D,
    kid: KidDef,
    x: number,
    y: number,
    dir: Dir,
    frame: number,
    scale: number,
  ) {
    const sx = frame * 64;
    const sy = DIR_ROW[dir] * 64;
    const size = 64 * scale;
    for (const layer of kid.layers) {
      const img = this.assets[layer];
      if (img) ctx.drawImage(img, sx, sy, 64, 64, x - size / 2, y - size * 0.97, size, size);
    }
  }

  private drawSelect(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#0a0a20';
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.fillText('Choose TWO kids to go with Dave', 160, 8);
    ctx.font = '7px "Courier New", monospace';

    const roster = this.kids.filter((k) => k.id !== 'dave');
    let hovered: KidDef | null = null;
    for (let i = 0; i < roster.length; i++) {
      const kid = roster[i];
      const cx = CELL_X0 + (i % 3) * (CELL_W + 4);
      const cy = CELL_Y0 + Math.floor(i / 3) * (CELL_H + 4);
      const isSel = this.selected.has(kid.id);
      const isHover =
        this.mouse.x >= cx && this.mouse.x <= cx + CELL_W && this.mouse.y >= cy && this.mouse.y <= cy + CELL_H;
      if (isHover) hovered = kid;
      ctx.fillStyle = isSel ? '#1a3a1a' : '#141430';
      ctx.fillRect(cx, cy, CELL_W, CELL_H);
      ctx.strokeStyle = isSel ? '#55ff55' : isHover ? '#8888cc' : '#333366';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, cy + 0.5, CELL_W - 1, CELL_H - 1);
      this.drawKidSprite(ctx, kid, cx + CELL_W / 2, cy + 44, 'down', 0, 0.7);
      ctx.fillStyle = kid.talkColor;
      ctx.fillText(kid.name.toUpperCase(), cx + CELL_W / 2, cy + 48);
      if (kid.ability) {
        ctx.fillStyle = '#7788aa';
        ctx.font = '6px "Courier New", monospace';
        ctx.fillText(kid.ability, cx + CELL_W / 2, cy + 56);
        ctx.font = '7px "Courier New", monospace';
      }
    }

    ctx.fillStyle = '#aaaaee';
    ctx.fillText(hovered ? hovered.tagline : 'Each kid has a special skill. Pick wisely.', 160, 165);

    if (this.selected.size === 2) {
      const hover = this.mouse.x >= 120 && this.mouse.x <= 200 && this.mouse.y >= 168 && this.mouse.y <= 188;
      ctx.fillStyle = hover ? '#55ff55' : '#00cc00';
      ctx.fillRect(120, 170, 80, 14);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('START', 160, 173);
      ctx.font = '7px "Courier New", monospace';
    } else {
      ctx.fillStyle = '#666688';
      ctx.fillText(`Pick ${2 - this.selected.size} more...`, 160, 173);
    }
    ctx.textAlign = 'left';
  }

  private drawPlay(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 320, SCENE_H);
    ctx.clip();
    this.room.draw(ctx, this.api);

    const roomId = this.kidStates[this.current].roomId;
    const present = this.party
      .filter((id) => this.kidStates[id].roomId === roomId)
      .sort((a, b) => this.kidStates[a].y - this.kidStates[b].y);
    for (const id of present) {
      const k = this.kidStates[id];
      const isCurrent = id === this.current;
      const walking = isCurrent && Math.hypot(k.tx - k.x, k.ty - k.y) > 1;
      const frame = walking ? 1 + (Math.floor(this.walkTime * 10) % 8) : 0;
      this.drawKidSprite(ctx, this.kidDef(id), k.x, k.y, k.dir, frame, KID_SCALE);
    }

    this.drawSpeech(ctx);
    ctx.restore();
    this.drawUi(ctx);
  }

  private drawSpeech(ctx: CanvasRenderingContext2D) {
    if (!this.speech) return;
    const speaker = this.kidStates[this.speech.kidId];
    if (!speaker || speaker.roomId !== this.kidStates[this.current].roomId) return;
    ctx.fillStyle = this.kidDef(this.speech.kidId).talkColor;
    ctx.textAlign = 'center';
    const words = this.speech.text.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 200 && line) {
        lines.push(line);
        line = w;
      } else line = test;
    }
    lines.push(line);
    const halfW = Math.max(...lines.map((l) => ctx.measureText(l).width)) / 2;
    const cx = Math.max(halfW + 4, Math.min(316 - halfW, speaker.x));
    let ty = Math.max(4, speaker.y - 42 - lines.length * 8);
    for (const l of lines) {
      ctx.fillText(l, cx, ty);
      ty += 8;
    }
    ctx.textAlign = 'left';
  }

  private drawUi(ctx: CanvasRenderingContext2D) {
    const { x, y } = this.mouse;

    let noun = '';
    if (y < SCENE_H) noun = this.objectAt(x, y)?.name ?? '';
    else noun = this.itemAt(x, y)?.name ?? '';
    ctx.fillStyle = '#111133';
    ctx.fillRect(0, SCENE_H, 320, 11);
    const currentDef = this.kidDef(this.current);
    ctx.fillStyle = currentDef.talkColor;
    ctx.fillText(currentDef.name, 4, SCENE_H + 2);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.verbLabel(this.selectedVerb)} ${noun}`.trim(), 160, SCENE_H + 2);
    ctx.textAlign = 'left';

    const hoverVerb = this.verbAt(x, y);
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 5; r++) {
        const [id, label] = VERB_COLUMNS[c][r];
        const active = id === this.selectedVerb || id === hoverVerb;
        ctx.fillStyle = active ? '#55ff55' : '#00aa00';
        ctx.fillText(label, VERB_COL_X[c], VERB_ROW_Y + r * VERB_ROW_H);
      }
    }

    const inv = this.kidStates[this.current].inventory;
    const hoverItem = this.itemAt(x, y);
    for (let i = 0; i < inv.length; i++) {
      const item = this.items[inv[i]];
      ctx.fillStyle = item === hoverItem ? '#ffbbff' : '#cc66cc';
      ctx.fillText(item.name, INV_X, VERB_ROW_Y + i * VERB_ROW_H);
    }
  }
}
