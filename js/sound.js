(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Lightweight procedural Web Audio synthesizer for futuristic UI feedback.
   * Requires no external audio assets and respects browser autoplay policies.
   */
  class SoundManager {
    constructor() {
      this.enabled = true;
      this.audioCtx = null;
    }

    isEnabled() {
      return this.enabled;
    }

    setEnabled(value) {
      this.enabled = Boolean(value);
      if (this.enabled) {
        this.playToggleOn();
      }
      return this.enabled;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.playToggleOn();
      }
      return this.enabled;
    }

    ensureContext() {
      if (!this.enabled) return null;

      const AudioContextCtor =
        window.AudioContext || window.webkitAudioContext || null;
      if (!AudioContextCtor) return null;

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextCtor();
      }

      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }

      return this.audioCtx;
    }

    playTone({
      frequency = 520,
      endFrequency = null,
      duration = 0.08,
      type = "sine",
      gain = 0.06,
      delay = 0,
    }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const startTime = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, startTime);
      if (endFrequency !== null) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, endFrequency),
          startTime + duration
        );
      }

      amp.gain.setValueAtTime(0.0001, startTime);
      amp.gain.linearRampToValueAtTime(gain, startTime + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    }

    playHover() {
      this.playTone({
        frequency: 660,
        endFrequency: 780,
        duration: 0.045,
        type: "triangle",
        gain: 0.025,
      });
    }

    playClick() {
      this.playTone({
        frequency: 520,
        endFrequency: 880,
        duration: 0.09,
        type: "sine",
        gain: 0.055,
      });
    }

    playStart() {
      this.playTone({
        frequency: 440,
        endFrequency: 660,
        duration: 0.1,
        type: "triangle",
        gain: 0.05,
        delay: 0,
      });
      this.playTone({
        frequency: 660,
        endFrequency: 990,
        duration: 0.14,
        type: "sine",
        gain: 0.055,
        delay: 0.07,
      });
    }

    playBack() {
      this.playTone({
        frequency: 540,
        endFrequency: 360,
        duration: 0.09,
        type: "sine",
        gain: 0.045,
      });
    }

    playInteract() {
      this.playTone({
        frequency: 580,
        endFrequency: 920,
        duration: 0.075,
        type: "triangle",
        gain: 0.045,
        delay: 0,
      });
      this.playTone({
        frequency: 920,
        endFrequency: 1180,
        duration: 0.09,
        type: "sine",
        gain: 0.04,
        delay: 0.055,
      });
    }

    playPanelOpen() {
      this.playTone({
        frequency: 420,
        endFrequency: 780,
        duration: 0.1,
        type: "sine",
        gain: 0.045,
      });
    }

    playPanelClose() {
      this.playTone({
        frequency: 620,
        endFrequency: 340,
        duration: 0.09,
        type: "sine",
        gain: 0.04,
      });
    }

    playCorrect() {
      this.playTone({
        frequency: 523.25,
        endFrequency: 659.25,
        duration: 0.09,
        type: "triangle",
        gain: 0.055,
        delay: 0,
      });
      this.playTone({
        frequency: 659.25,
        endFrequency: 1046.5,
        duration: 0.14,
        type: "sine",
        gain: 0.06,
        delay: 0.07,
      });
    }

    playIncorrect() {
      this.playTone({
        frequency: 340,
        endFrequency: 240,
        duration: 0.11,
        type: "sawtooth",
        gain: 0.035,
        delay: 0,
      });
      this.playTone({
        frequency: 240,
        endFrequency: 170,
        duration: 0.13,
        type: "triangle",
        gain: 0.04,
        delay: 0.09,
      });
    }

    playToggleOn() {
      this.playTone({
        frequency: 480,
        endFrequency: 720,
        duration: 0.07,
        type: "sine",
        gain: 0.045,
        delay: 0,
      });
      this.playTone({
        frequency: 720,
        endFrequency: 960,
        duration: 0.08,
        type: "triangle",
        gain: 0.04,
        delay: 0.055,
      });
    }
  }

  AIRobotLab.SoundManager = SoundManager;
})();
