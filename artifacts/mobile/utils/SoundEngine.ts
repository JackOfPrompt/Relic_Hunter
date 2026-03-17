import { Platform } from "react-native";

type OscType = "sine" | "square" | "sawtooth" | "triangle";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimeout: ReturnType<typeof setTimeout> | null = null;
  private musicPlaying = false;
  private readonly enabled = Platform.OS === "web";

  private init(): boolean {
    if (!this.enabled) return false;
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.7;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.38;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.9;
        this.sfxGain.connect(this.masterGain);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    } catch {
      return false;
    }
  }

  private note(freq: number, startTime: number, dur: number, type: OscType = "sawtooth", vol = 0.25, target: GainNode | null = null) {
    if (!this.ctx) return;
    const dest = target ?? this.musicGain ?? this.masterGain;
    if (!dest) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.value = freq;

      filter.type = "lowpass";
      filter.frequency.value = freq < 200 ? 800 : 2400;
      filter.Q.value = 0.6;

      const att = Math.min(0.025, dur * 0.1);
      const rel = Math.min(0.08, dur * 0.35);
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + att);
      gain.gain.setValueAtTime(vol, startTime + dur - rel);
      gain.gain.linearRampToValueAtTime(0, startTime + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.01);
    } catch { /* ignore */ }
  }

  private noise(startTime: number, dur: number, freqCenter: number, type: BiquadFilterType, vol: number, target: GainNode | null = null) {
    if (!this.ctx) return;
    const dest = target ?? this.sfxGain ?? this.masterGain;
    if (!dest) return;
    try {
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freqCenter;
      filter.Q.value = 1.2;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(startTime);
    } catch { /* ignore */ }
  }

  // ─── Indiana Jones "Raiders March" inspired heroic march ───────────────────
  startMusic() {
    if (this.musicPlaying) return;
    if (!this.init()) return;
    this.musicPlaying = true;
    this.scheduleLoop();
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimeout) clearTimeout(this.musicTimeout);
  }

  private scheduleLoop() {
    if (!this.musicPlaying || !this.ctx) return;
    const BPM = 130;
    const B = 60 / BPM;          // seconds per beat
    const t = this.ctx.currentTime + 0.04;
    const BARS = 16;              // 16-beat loop

    // ── MELODY (heroic march in E major) ──────────────────────────────────────
    // [freq, startBeat, durationBeats]
    const melody: [number, number, number][] = [
      // Phrase 1 — the iconic pickup + first statement
      [329.63, 0.00, 0.45],   // E4
      [369.99, 0.50, 0.20],   // F#4
      [415.30, 0.75, 0.20],   // G#4
      [440.00, 1.00, 0.45],   // A4
      [493.88, 1.50, 0.45],   // B4
      [415.30, 2.00, 0.20],   // G#4
      [329.63, 2.25, 0.20],   // E4
      [246.94, 2.50, 1.35],   // B3 (long, resolution)

      // Phrase 2 — climbs to high note
      [329.63, 4.00, 0.45],   // E4
      [369.99, 4.50, 0.20],   // F#4
      [415.30, 4.75, 0.20],   // G#4
      [440.00, 5.00, 0.45],   // A4
      [493.88, 5.50, 0.45],   // B4
      [554.37, 6.00, 0.45],   // C#5
      [659.25, 6.50, 1.35],   // E5 ← the soaring high note!

      // Phrase 3 — descending fill
      [587.33, 8.00, 0.45],   // D5
      [493.88, 8.50, 0.20],   // B4
      [440.00, 8.75, 0.20],   // A4
      [415.30, 9.00, 0.45],   // G#4
      [493.88, 9.50, 0.20],   // B4
      [440.00, 9.75, 0.20],   // A4
      [415.30,10.00, 0.20],   // G#4
      [369.99,10.25, 0.20],   // F#4
      [415.30,10.50, 1.35],   // G#4 (settle)

      // Phrase 4 — triumphant bridge back
      [329.63,12.00, 0.45],   // E4
      [440.00,12.50, 0.45],   // A4
      [493.88,13.00, 0.45],   // B4
      [554.37,13.50, 0.45],   // C#5
      [659.25,14.00, 0.88],   // E5
      [493.88,15.00, 0.45],   // B4
      [440.00,15.50, 0.45],   // A4
    ];

    for (const [freq, sb, db] of melody) {
      this.note(freq, t + sb * B, db * B, "sawtooth", 0.22, this.musicGain);
    }

    // ── HARMONY (counter-melody, a 3rd below) ─────────────────────────────────
    const harmony: [number, number, number][] = [
      [246.94, 0.00, 0.45],
      [293.66, 1.00, 0.45],
      [369.99, 1.50, 0.45],
      [293.66, 2.00, 0.45],
      [184.99, 2.50, 1.35],
      [246.94, 4.00, 0.45],
      [329.63, 5.00, 0.45],
      [369.99, 5.50, 0.45],
      [440.00, 6.00, 0.45],
      [493.88, 6.50, 1.35],
      [440.00, 8.00, 0.45],
      [369.99, 9.00, 0.45],
      [329.63,10.00, 0.45],
      [246.94,10.50, 1.35],
      [246.94,12.00, 0.45],
      [329.63,12.50, 0.45],
      [369.99,13.00, 0.88],
      [493.88,14.00, 0.88],
      [369.99,15.00, 0.88],
    ];
    for (const [freq, sb, db] of harmony) {
      this.note(freq, t + sb * B, db * B, "triangle", 0.12, this.musicGain);
    }

    // ── BASS LINE ─────────────────────────────────────────────────────────────
    const bass: [number, number, number][] = [
      [82.41,  0, 0.75],  // E2
      [82.41,  1, 0.75],
      [110.00, 2, 0.75],  // A2
      [82.41,  3, 0.75],
      [82.41,  4, 0.75],
      [110.00, 5, 0.75],
      [82.41,  6, 0.75],
      [123.47, 7, 0.75],  // B2
      [82.41,  8, 0.75],
      [110.00, 9, 0.75],
      [98.00, 10, 0.75],  // D2
      [82.41, 11, 0.75],
      [110.00,12, 0.75],
      [110.00,13, 0.75],
      [123.47,14, 0.75],
      [110.00,15, 0.75],
    ];
    for (const [freq, sb, db] of bass) {
      this.note(freq, t + sb * B, db * B, "triangle", 0.32, this.musicGain);
    }

    // ── MARCH DRUMS ───────────────────────────────────────────────────────────
    for (let i = 0; i < BARS; i++) {
      const bt = t + i * B;
      const beat4 = i % 4;

      // Kick on 1 and 3
      if (beat4 === 0 || beat4 === 2) this.kick(bt);
      // Snare on 2 and 4
      if (beat4 === 1 || beat4 === 3) this.snare(bt);
      // Hi-hat every eighth
      this.hihat(bt);
      this.hihat(bt + B * 0.5);

      // Extra accent kick on beat 3 of first measure (march feel)
      if (i === 2) this.kick(bt + B * 0.5);
    }

    const loopMs = BARS * B * 1000 - 80;
    this.musicTimeout = setTimeout(() => {
      if (this.musicPlaying) this.scheduleLoop();
    }, loopMs);
  }

  private kick(t: number) {
    if (!this.ctx || !this.musicGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.18);
      gain.gain.setValueAtTime(0.9, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.23);
    } catch { /* ignore */ }
  }

  private snare(t: number) {
    if (!this.ctx || !this.musicGain) return;
    this.noise(t, 0.12, 3200, "bandpass", 0.35, this.musicGain);
    // Also add a small tone pop
    this.note(180, t, 0.06, "triangle", 0.1, this.musicGain);
  }

  private hihat(t: number) {
    if (!this.ctx || !this.musicGain) return;
    this.noise(t, 0.035, 9000, "highpass", 0.1, this.musicGain);
  }

  // ─── SOUND EFFECTS ─────────────────────────────────────────────────────────

  playWhipCrack() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    // 1) Whoosh sweep — the whip swinging through air
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(1800, t + 0.14);
      filter.type = "bandpass";
      filter.frequency.value = 800;
      filter.Q.value = 0.5;
      gain.gain.setValueAtTime(0.55, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.2);
    } catch { /* ignore */ }

    // 2) The CRACK — sharp noise burst at peak
    this.noise(t + 0.12, 0.07, 6500, "bandpass", 0.9, this.sfxGain);

    // 3) Short resonant ring after crack
    this.note(880, t + 0.14, 0.08, "sine", 0.15, this.sfxGain);
  }

  playJump() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.14);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.17);
    } catch { /* ignore */ }
  }

  playCoin() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [880, 1174.66, 1318.5].forEach((freq, i) => {
      this.note(freq, t + i * 0.07, 0.14, "sine", 0.22, this.sfxGain);
    });
  }

  playHit() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch { /* ignore */ }
    this.noise(t, 0.06, 400, "lowpass", 0.35, this.sfxGain);
  }

  playEnemyDeath() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.28);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.31);
    } catch { /* ignore */ }
  }

  playShoot() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.noise(t, 0.09, 1200, "bandpass", 0.55, this.sfxGain);
    this.note(220, t, 0.07, "sawtooth", 0.2, this.sfxGain);
  }

  playBossHit() {
    if (!this.init() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.note(110, t, 0.22, "sawtooth", 0.5, this.sfxGain);
    this.noise(t, 0.1, 800, "lowpass", 0.4, this.sfxGain);
  }

  setMusicVolume(vol: number) {
    if (this.musicGain) this.musicGain.gain.value = vol * 0.38;
  }

  setSfxVolume(vol: number) {
    if (this.sfxGain) this.sfxGain.gain.value = vol * 0.9;
  }

  resume() {
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }
}

export const soundEngine = new SoundEngine();
