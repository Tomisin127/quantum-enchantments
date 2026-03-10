import { QuantumState, complexPhase, complexMagnitude } from "./diracParser";

export class QuantumAudioGenerator {
  private audioContext: AudioContext;
  private oscillators: OscillatorNode[] = [];
  private gains: GainNode[] = [];
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private currentState: QuantumState | null = null;

  constructor() {
    // Create or get audio context
    const audioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new audioContextClass();

    // Master gain for overall volume control
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.15;
    this.masterGain.connect(this.audioContext.destination);

    // Create three oscillators for rich ambient sound
    for (let i = 0; i < 3; i++) {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      // Set initial frequency to something pleasant
      osc.frequency.value = 200 + i * 150;
      gain.gain.value = 0;

      // Wire oscillator -> gain -> master
      osc.connect(gain);
      gain.connect(this.masterGain);

      // Set waveform for tonal quality
      osc.type = i === 0 ? "sine" : i === 1 ? "sine" : "triangle";

      this.oscillators.push(osc);
      this.gains.push(gain);
    }

    // Start all oscillators
    this.oscillators.forEach((osc) => {
      try {
        osc.start(0);
      } catch (e) {
        // Already started
      }
    });

    this.isPlaying = false;
  }

  // Play the audio
  play() {
    // Resume audio context if suspended (required for user interaction)
    if (this.audioContext.state === "suspended") {
      this.audioContext.resume().then(() => {
        console.log("[v0] Audio context resumed");
      }).catch((err) => {
        console.error("[v0] Audio context resume failed:", err);
      });
    }

    // Immediately start oscillators if not running
    const now = this.audioContext.currentTime;
    this.oscillators.forEach((osc) => {
      try {
        // Check if oscillator is still running by checking its state
        if (osc.onended === null) {
          osc.start(now);
        }
      } catch (e) {
        // Already started
      }
    });

    // Fade in smoothly
    this.masterGain.gain.setTargetAtTime(0.15, now, 0.1);
    this.isPlaying = true;
    console.log("[v0] Audio playback started");
  }

  // Stop the audio
  stop() {
    const now = this.audioContext.currentTime;
    this.masterGain.gain.setTargetAtTime(0.0, now, 0.2);
    this.isPlaying = false;
  }

  // Update audio based on quantum state
  updateState(state: QuantumState, transitionTime: number = 0.3) {
    const amplitude0 = complexMagnitude(state.amplitude0);
    const amplitude1 = complexMagnitude(state.amplitude1);
    const phase0 = complexPhase(state.amplitude0);
    const phase1 = complexPhase(state.amplitude1);

    // Calculate probabilities
    const prob0 = amplitude0 * amplitude0;
    const prob1 = amplitude1 * amplitude1;
    const phaseDiff = (phase1 - phase0 + Math.PI) % (2 * Math.PI) - Math.PI;

    // Base frequency (100-400 Hz range based on phase difference)
    const phaseNorm = (phaseDiff + Math.PI) / (2 * Math.PI); // Normalize to [0, 1]
    const baseFreq = 150 + phaseNorm * 200; // 150-350 Hz

    const now = this.audioContext.currentTime;
    const endTime = now + transitionTime;

    // Oscillator 1: Fundamental frequency
    this.oscillators[0].frequency.setTargetAtTime(baseFreq, now, transitionTime / 3);

    // Oscillator 2: Harmonic (perfect fifth = 1.5x)
    this.oscillators[1].frequency.setTargetAtTime(baseFreq * 1.5, now, transitionTime / 3);

    // Oscillator 3: Higher harmonic (octave + major third)
    this.oscillators[2].frequency.setTargetAtTime(baseFreq * 2.5, now, transitionTime / 3);

    // Volume mapping: amplitude -> volume (quieter for low amplitude, louder for high)
    const totalAmp = (amplitude0 + amplitude1) / 2;

    // Gain for each oscillator based on probabilities
    const gain0Target = Math.max(0.02, prob0 * 0.25);
    const gain1Target = Math.max(0.02, prob1 * 0.25);
    const gain2Target = Math.max(0.02, Math.abs(prob0 - prob1) * 0.15);

    this.gains[0].gain.setTargetAtTime(gain0Target, now, transitionTime / 3);
    this.gains[1].gain.setTargetAtTime(gain1Target, now, transitionTime / 3);
    this.gains[2].gain.setTargetAtTime(gain2Target, now, transitionTime / 3);

    // Master volume follows total amplitude
    const masterTarget = this.isPlaying ? Math.max(0.05, totalAmp * 0.2) : 0;
    this.masterGain.gain.setTargetAtTime(masterTarget, now, transitionTime / 2);

    this.currentState = state;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  dispose() {
    try {
      this.oscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch (e) {
          // Already stopped
        }
      });
    } catch (e) {
      // Dispose errors
    }
  }
}

// Singleton instance management
let audioGenerator: QuantumAudioGenerator | null = null;

export function getAudioGenerator(): QuantumAudioGenerator {
  if (!audioGenerator) {
    try {
      audioGenerator = new QuantumAudioGenerator();
    } catch (e) {
      console.error("[v0] Failed to create audio generator:", e);
      // Fallback - create a dummy that does nothing
      audioGenerator = {
        play: () => {},
        stop: () => {},
        updateState: () => {},
        getIsPlaying: () => false,
        dispose: () => {},
      } as any;
    }
  }
  return audioGenerator;
}

export function disposeAudioGenerator() {
  if (audioGenerator) {
    try {
      audioGenerator.dispose();
    } catch (e) {
      // Ignore dispose errors
    }
    audioGenerator = null;
  }
}
