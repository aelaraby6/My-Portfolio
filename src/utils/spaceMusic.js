/**
 * Procedural Deep-Space Ambient Soundscape Engine (Web Audio API)
 *
 * Generates a warm, evolving, cinematic cosmic soundscape designed to complement
 * the portfolio's space aesthetic and Detective Conan theme — zero external
 * audio files, zero broken links, seamless infinite evolution, and smooth
 * fade-in / fade-out transitions.
 *
 * Chord progression (Am9 -> Fmaj7#11 -> Cmaj9 -> Em7add11):
 * Airy, contemplative, slightly mysterious, ideal for browsing & deep focus.
 */

const CHORD_PROGRESSION = [
  {
    name: 'Am9',
    bass: 55.0, // A1
    pad: [110.0, 164.81, 196.0, 246.94, 261.63], // A2, E3, G3, B3, C4
    shimmer: [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66], // C5, E5, G5, B5, C6, D6
  },
  {
    name: 'Fmaj7#11',
    bass: 43.65, // F1
    pad: [87.31, 130.81, 164.81, 220.0, 246.94], // F2, C3, E3, A3, B3
    shimmer: [493.88, 523.25, 659.25, 783.99, 880.0, 987.77], // B4, C5, E5, G5, A5, B5
  },
  {
    name: 'Cmaj9',
    bass: 65.41, // C2
    pad: [130.81, 196.0, 246.94, 293.66, 329.63], // C3, G3, B3, D4, E4
    shimmer: [523.25, 587.33, 659.25, 783.99, 987.77, 1318.51], // C5, D5, E5, G5, B5, E6
  },
  {
    name: 'Em7add11',
    bass: 41.2, // E1
    pad: [82.41, 123.47, 146.83, 196.0, 220.0], // E2, B2, D3, G3, A3
    shimmer: [493.88, 587.33, 659.25, 783.99, 880.0, 1174.66], // B4, D5, E5, G5, A5, D6
  },
];

const CHORD_DURATION_SEC = 10.5;
const TARGET_VOLUME = 0.42;

class SpaceMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbInput = null;
    this.delayInput = null;
    this.dryBus = null;
    this.noiseSource = null;
    this.noiseFilter = null;
    this.lfoOsc = null;
    this.chordTimer = null;
    this.shimmerTimer = null;
    this.stopTimer = null;
    this.chordIndex = 0;
    this.playing = false;
    this.activeNodes = new Set();
  }

  get isPlaying() {
    return this.playing;
  }

  _createImpulseResponse(ctx, duration = 3.8, decay = 2.6) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soften initial transient slightly for a dreamy cosmic bloom
        const attackEnv = Math.min(1, i / (sampleRate * 0.04));
        const env = attackEnv * Math.pow(1 - t, decay);
        // Gentle low-pass smoothing on the noise tail so reverb feels warm, never fizzy
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  _createPinkNoiseBuffer(ctx, duration = 4) {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const output = buffer.getChannelData(0);

    // Paul Kellet's refined pink noise filter
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  _ensureContext() {
    if (this.ctx) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API is not supported in this browser.');
    }

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Gentle master dynamics compressor for smooth, fatigue-free background listening
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.08;
    compressor.release.value = 0.35;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Warm master tilt filter to keep high frequencies silky
    const dryBus = ctx.createBiquadFilter();
    dryBus.type = 'lowpass';
    dryBus.frequency.value = 3400;
    dryBus.Q.value = 0.4;
    dryBus.connect(compressor);
    this.dryBus = dryBus;

    // Lush deep-space convolution reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = this._createImpulseResponse(ctx, 3.8, 2.5);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 2200;

    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.72;

    const reverbInput = ctx.createGain();
    reverbInput.gain.value = 1;
    reverbInput.connect(convolver);
    convolver.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(compressor);
    this.reverbInput = reverbInput;

    // Subtle stereo ping-pong delay for floating shimmer echoes
    const delayInput = ctx.createGain();
    delayInput.gain.value = 1;

    const delayL = ctx.createDelay(2.0);
    delayL.delayTime.value = 0.52;
    const delayR = ctx.createDelay(2.0);
    delayR.delayTime.value = 0.78;

    const feedbackL = ctx.createGain();
    feedbackL.gain.value = 0.32;
    const feedbackR = ctx.createGain();
    feedbackR.gain.value = 0.28;

    const delayFilterL = ctx.createBiquadFilter();
    delayFilterL.type = 'lowpass';
    delayFilterL.frequency.value = 1900;
    const delayFilterR = ctx.createBiquadFilter();
    delayFilterR.type = 'lowpass';
    delayFilterR.frequency.value = 1650;

    const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panL) panL.pan.value = -0.58;
    if (panR) panR.pan.value = 0.58;

    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.36;

    delayInput.connect(delayL);
    delayInput.connect(delayR);

    delayL.connect(delayFilterL);
    delayFilterL.connect(feedbackL);
    feedbackL.connect(delayR);

    delayR.connect(delayFilterR);
    delayFilterR.connect(feedbackR);
    feedbackR.connect(delayL);

    if (panL && panR) {
      delayFilterL.connect(panL);
      delayFilterR.connect(panR);
      panL.connect(delayWet);
      panR.connect(delayWet);
    } else {
      delayFilterL.connect(delayWet);
      delayFilterR.connect(delayWet);
    }
    delayWet.connect(compressor);
    delayWet.connect(reverbInput);
    this.delayInput = delayInput;
  }

  _startCosmicAir() {
    const ctx = this.ctx;
    if (!ctx || this.noiseSource) return;

    const noise = ctx.createBufferSource();
    noise.buffer = this._createPinkNoiseBuffer(ctx, 4);
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.6;

    // Very slow breathing modulation for distant nebula texture
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.055; // ~18 second cycle
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 210;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const airGain = ctx.createGain();
    airGain.gain.value = 0.06;

    noise.connect(filter);
    filter.connect(airGain);
    airGain.connect(this.reverbInput);

    noise.start();
    lfo.start();

    this.noiseSource = noise;
    this.noiseFilter = filter;
    this.lfoOsc = lfo;
  }

  _stopCosmicAir() {
    try {
      this.noiseSource?.stop();
      this.noiseSource?.disconnect();
    } catch {}
    try {
      this.lfoOsc?.stop();
      this.lfoOsc?.disconnect();
    } catch {}
    this.noiseSource = null;
    this.noiseFilter = null;
    this.lfoOsc = null;
  }

  _trackNode(node, stopTime) {
    this.activeNodes.add(node);
    const delayMs = Math.max(0, (stopTime - this.ctx.currentTime) * 1000 + 250);
    setTimeout(() => {
      this.activeNodes.delete(node);
      try {
        node.disconnect();
      } catch {}
    }, delayMs);
  }

  _playChord(chord) {
    if (!this.playing || !this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const attack = 3.2;
    const hold = CHORD_DURATION_SEC - 2.0;
    const release = 4.6;
    const endTime = now + attack + hold + release;

    // 1. Deep warm sub-bass foundation
    const bassOsc = ctx.createOscillator();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(chord.bass, now);

    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.value = 180;

    const bassGain = ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.24, now + attack);
    bassGain.gain.setValueAtTime(0.24, now + attack + hold);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.dryBus);
    bassGain.connect(this.reverbInput);

    bassOsc.start(now);
    bassOsc.stop(endTime + 0.1);
    this._trackNode(bassOsc, endTime + 0.1);
    this._trackNode(bassGain, endTime + 0.1);

    // 2. Lush detuned analog pad voices
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.Q.value = 1.1;
    padFilter.frequency.setValueAtTime(360, now);
    padFilter.frequency.linearRampToValueAtTime(920, now + attack + hold * 0.45);
    padFilter.frequency.linearRampToValueAtTime(420, endTime);

    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.0001, now);
    padBus.gain.linearRampToValueAtTime(0.085, now + attack);
    padBus.gain.setValueAtTime(0.075, now + attack + hold);
    padBus.gain.exponentialRampToValueAtTime(0.0001, endTime);

    padFilter.connect(padBus);
    padBus.connect(this.dryBus);
    padBus.connect(this.reverbInput);
    this._trackNode(padBus, endTime + 0.1);

    chord.pad.forEach((freq, idx) => {
      const detunes = [-6.5, 6.5];
      detunes.forEach((cents, dIdx) => {
        const osc = ctx.createOscillator();
        osc.type = dIdx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(cents + (Math.random() - 0.5) * 2, now);

        const voiceGain = ctx.createGain();
        // Slightly taper upper pad notes for balanced warmth
        const level = dIdx === 0 ? 0.52 : 0.72;
        voiceGain.gain.value = level * (idx === 0 ? 1.05 : 0.9);

        if (ctx.createStereoPanner) {
          const pan = ctx.createStereoPanner();
          const spread = ((idx / Math.max(1, chord.pad.length - 1)) * 2 - 1) * 0.45;
          pan.pan.value = dIdx === 0 ? spread : -spread * 0.7;
          osc.connect(voiceGain);
          voiceGain.connect(pan);
          pan.connect(padFilter);
        } else {
          osc.connect(voiceGain);
          voiceGain.connect(padFilter);
        }

        osc.start(now);
        osc.stop(endTime + 0.1);
        this._trackNode(osc, endTime + 0.1);
      });
    });
  }

  _playShimmerNote(freq) {
    if (!this.playing || !this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const decay = 3.6 + Math.random() * 1.6;
    const endTime = now + decay;

    // Pure crystalline fundamental + faint glassy harmonic
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const gain1 = ctx.createGain();
    const peak = 0.055 + Math.random() * 0.025;
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(peak, now + 0.045);
    gain1.gain.exponentialRampToValueAtTime(0.0001, endTime);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.linearRampToValueAtTime(peak * 0.2, now + 0.025);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.45);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const out = pan || ctx.createGain();
    if (pan) {
      pan.pan.value = (Math.random() * 2 - 1) * 0.65;
    }

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(out);
    gain2.connect(out);

    out.connect(this.dryBus);
    out.connect(this.delayInput);
    out.connect(this.reverbInput);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(endTime + 0.1);
    osc2.stop(endTime + 0.1);

    this._trackNode(osc1, endTime + 0.1);
    this._trackNode(osc2, endTime + 0.1);
    this._trackNode(out, endTime + 0.1);
  }

  _scheduleNextChord() {
    if (!this.playing) return;
    const chord = CHORD_PROGRESSION[this.chordIndex];
    this._playChord(chord);
    this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;

    this.chordTimer = setTimeout(() => {
      this._scheduleNextChord();
    }, CHORD_DURATION_SEC * 1000);
  }

  _scheduleNextShimmer() {
    if (!this.playing) return;

    // Pick a note from the currently sounding chord (one step behind incremented index)
    const activeChordIdx =
      (this.chordIndex - 1 + CHORD_PROGRESSION.length) % CHORD_PROGRESSION.length;
    const chord = CHORD_PROGRESSION[activeChordIdx];
    const pool = chord.shimmer;
    const note = pool[Math.floor(Math.random() * pool.length)];

    this._playShimmerNote(note);

    // Occasionally play a gentle companion fifth/third note a moment later
    if (Math.random() < 0.34) {
      const second = pool[Math.floor(Math.random() * pool.length)];
      if (second !== note) {
        setTimeout(() => {
          if (this.playing) this._playShimmerNote(second);
        }, 650 + Math.random() * 550);
      }
    }

    const nextMs = 1900 + Math.random() * 2400;
    this.shimmerTimer = setTimeout(() => {
      this._scheduleNextShimmer();
    }, nextMs);
  }

  async start() {
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    this._ensureContext();

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.playing) return;
    this.playing = true;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + 1.4);

    this._startCosmicAir();
    this._scheduleNextChord();

    // Let the pad bloom briefly before introducing the first starry shimmer note
    this.shimmerTimer = setTimeout(() => {
      if (this.playing) this._scheduleNextShimmer();
    }, 1100);
  }

  stop() {
    if (!this.playing && !this.ctx) return;
    this.playing = false;

    if (this.chordTimer) {
      clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.shimmerTimer) {
      clearTimeout(this.shimmerTimer);
      this.shimmerTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      this.stopTimer = setTimeout(() => {
        if (!this.playing) {
          this._stopCosmicAir();
          this.activeNodes.forEach((node) => {
            try {
              node.stop?.();
              node.disconnect?.();
            } catch {}
          });
          this.activeNodes.clear();
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        }
      }, 850);
    }
  }

  async toggle() {
    if (this.playing) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }
}

export const spaceMusic = new SpaceMusicEngine();
