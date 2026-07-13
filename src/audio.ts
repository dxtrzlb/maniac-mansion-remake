type Track = 'night' | 'mansion' | 'cellar' | 'lab' | 'win' | 'none';

const SEQUENCES: Record<Exclude<Track, 'none'>, { bass: number[]; lead: number[]; stepMs: number }> = {
  // spooky slow minor arpeggios
  night: {
    bass: [110, 0, 110, 0, 82, 0, 98, 0],
    lead: [440, 0, 523, 0, 415, 0, 392, 0],
    stepMs: 340,
  },
  mansion: {
    bass: [98, 0, 98, 116, 87, 0, 73, 0],
    lead: [392, 0, 466, 440, 392, 0, 349, 0],
    stepMs: 300,
  },
  cellar: {
    bass: [73, 0, 0, 73, 65, 0, 0, 69],
    lead: [0, 293, 0, 0, 277, 0, 0, 261],
    stepMs: 320,
  },
  // frantic finale
  lab: {
    bass: [131, 131, 155, 131, 175, 155, 131, 116],
    lead: [523, 622, 523, 466, 523, 622, 698, 622],
    stepMs: 170,
  },
  // triumphant
  win: {
    bass: [131, 165, 196, 262, 196, 165, 131, 0],
    lead: [523, 659, 784, 1046, 784, 659, 523, 0],
    stepMs: 220,
  },
};

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private track: Track = 'none';
  muted = false;

  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.45;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.28;
    this.musicGain.connect(this.master);
  }

  resume() {
    this.ensure();
    if (this.ctx!.state === 'suspended') this.ctx!.resume();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.45;
    return this.muted;
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, dest: AudioNode) {
    if (!this.ctx || freq <= 0) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  sfx(name: 'pickup' | 'door' | 'unlock' | 'deny' | 'win' | 'click' | 'power' | 'switch') {
    this.ensure();
    if (this.muted || !this.master) return;
    const m = this.master;
    switch (name) {
      case 'pickup':
        this.tone(660, 0.08, 'square', 0.25, m);
        setTimeout(() => this.tone(990, 0.1, 'square', 0.25, m), 70);
        break;
      case 'door':
        this.tone(180, 0.14, 'sawtooth', 0.2, m);
        break;
      case 'unlock':
        this.tone(520, 0.06, 'square', 0.2, m);
        setTimeout(() => this.tone(780, 0.12, 'square', 0.22, m), 60);
        break;
      case 'deny':
        this.tone(160, 0.12, 'sawtooth', 0.22, m);
        setTimeout(() => this.tone(120, 0.16, 'sawtooth', 0.22, m), 90);
        break;
      case 'switch':
        this.tone(300, 0.05, 'square', 0.2, m);
        break;
      case 'power':
        this.tone(80, 0.3, 'sawtooth', 0.25, m);
        setTimeout(() => this.tone(160, 0.3, 'sawtooth', 0.2, m), 120);
        break;
      case 'click':
        this.tone(880, 0.03, 'square', 0.12, m);
        break;
      case 'win':
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'square', 0.28, m), i * 130));
        break;
    }
  }

  music(track: Track) {
    this.ensure();
    if (track === this.track) return;
    this.track = track;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (track === 'none') return;
    this.step = 0;
    const seq = SEQUENCES[track];
    this.timer = window.setInterval(() => {
      if (this.muted || !this.musicGain) return;
      const i = this.step % seq.bass.length;
      this.tone(seq.bass[i], seq.stepMs / 1000 * 0.9, 'triangle', 0.5, this.musicGain);
      this.tone(seq.lead[i], seq.stepMs / 1000 * 0.8, 'square', 0.22, this.musicGain);
      this.step++;
    }, seq.stepMs);
  }
}
