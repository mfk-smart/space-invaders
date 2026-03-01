class SoundEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.enabled = true;

    // Initialize audio context on first user interaction
    const initAudio = () => {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext ||
          window.webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = 0.3; // Master volume at 30%
        this.masterGain.connect(this.audioContext.destination);
      }
    };

    // Auto-initialize on first interaction
    ["click", "keydown", "touchstart"].forEach((event) => {
      document.addEventListener(event, initAudio, { once: true });
    });
  }

  /**
   * Player shooting sound - classic high-pitched pew pew
   */
  playPlayerShoot() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // Oscillator for the main tone
    const oscillator = this.audioContext.createOscillator();
    oscillator.type = "square";

    const freq = this.random(600, 900);
    oscillator.frequency.setValueAtTime(freq, now);

    oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.1);

    // Create gain envelope for punchy sound
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    oscillator.connect(gain);
    gain.connect(this.masterGain);

    oscillator.start(now);
    oscillator.stop(now + 0.1);
  }

  /**
   * Enemy shooting sound - deeper, more menacing tone
   */
  playEnemyShoot() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // Lower frequency for enemy sound
    const oscillator = this.audioContext.createOscillator();
    oscillator.type = "sawtooth";

    const freq = this.random(150, 250);
    oscillator.frequency.setValueAtTime(freq, now);

    oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.15);

    // More decay for enemy sound
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    oscillator.connect(gain);
    gain.connect(this.masterGain);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }

  /**
   * Enemy explosion - crunchy, descending sound
   */
  playEnemyExplosion() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // White noise buffer for explosion texture
    const bufferSize = this.audioContext.sampleRate * 0.3; // 300ms
    const buffer = this.audioContext.createBuffer(
      1,
      bufferSize,
      this.audioContext.sampleRate
    );
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Noise source
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;

    // Filter to shape the explosion sound
    const filter = this.audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + 0.2);

    // Gain envelope for explosion burst
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
  }

  /**
   * Player explosion - more dramatic and sustained than enemy explosions
   */
  playPlayerExplosion() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // More intense white noise for player explosion
    const bufferSize = this.audioContext.sampleRate * 0.5; // 500ms
    const buffer = this.audioContext.createBuffer(
      1,
      bufferSize,
      this.audioContext.sampleRate
    );
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;

    // Dual filters for richer sound
    const filter1 = this.audioContext.createBiquadFilter();
    filter1.type = "lowpass";
    filter1.frequency.setValueAtTime(800, now);

    filter1.frequency.exponentialRampToValueAtTime(50, now + 0.3);

    const filter2 = this.audioContext.createBiquadFilter();
    filter2.type = "highpass";
    filter2.frequency.setValueAtTime(100, now);

    // More powerful gain envelope
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.9, now);

    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
  }

  /**
   * Toggle sound on/off (useful for mute button)
   */
  toggle(enabled) {
    this.enabled = enabled;
  }

  /**
   * Set master volume (0.0 to 1.0)
   */
  setVolume(volume) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  /**
   * Round frequency to nearest musical note for retro feel
   */
  frequency(freq) {
    return Math.round(freq);
  }

  /**
   * Utility random number generator with seed for repeatable patterns
   */
  random(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * Cleanup audio context when shutting down game
   */
  destroy() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Export for use in the game
if (typeof module !== "undefined" && module.exports) {
  module.exports = SoundEngine;
} else {
  window.SoundEngine = SoundEngine;
}
