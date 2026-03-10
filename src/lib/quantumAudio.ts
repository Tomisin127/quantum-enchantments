import { QuantumState, complexPhase, complexMagnitude } from "./diracParser";

export class QuantumAudioGenerator {
  private audioContext: AudioContext;
  private oscillators: OscillatorNode[] = [];
  private gains: GainNode[] = [];
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private currentState: QuantumState | null = null;
  private filter: BiquadFilterNode;
  private delayLine: DelayNode;
  private dryGain: GainNode;
  private wetGain: GainNode;

  constructor() {
    this.audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();

    // Create nodes
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.1; // Start quiet

    // Create filter for tonal character
    this.filter = this.audioContext.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 2000;

    // Create delay for ambient reverb
    this.delayLine = this.audioContext.createDelay(2);
    this.delayLine.delayTime.value = 0.3;

    this.dryGain = this.audioContext.createGain();
    this.dryGain.gain.value = 0.7;

    this.wetGain = this.audioContext.createGain();
    this.wetGain.gain.value = 0.3;

    // Wire up the audio graph
    // oscillators -> filter -> [dryGain + delayLine -> wetGain] -> masterGain -> destination
    this.filter.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    this.filter.connect(this.delayLine);
    this.delayLine.connect(this.wetGain);
    this.wetGain.connect(this.masterGain);

    this.masterGain.connect(this.audioContext.destination);

    // Create three oscillators with different waveforms
    for (let i = 0; i < 3; i++) {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.filter);

      this.oscillators.push(osc);
      this.gains.push(gain);
    }

    // Set initial waveforms for tonal variety
    this.oscillators[0].type = "sine";
    this.oscillators[1].type = "sine";
    this.oscillators[2].type = "triangle";

    // Start oscillators
    this.oscillators.forEach((osc) => osc.start(0));
    this.isPlaying = true;
  }

  // Update audio based on quantum state
  updateState(state: QuantumState, transitionTime: number = 0.5) {
    if (!this.isPlaying) return;

    const amplitude0 = complexMagnitude(state.amplitude0);
    const amplitude1 = complexMagnitude(state.amplitude1);
    const phase0 = complexPhase(state.amplitude0);
    const phase1 = complexPhase(state.amplitude1);
    const phaseDiff = phase1 - phase0;

    // Normalize amplitudes to [0, 1]
    const prob0 = amplitude0 * amplitude0;
    const prob1 = amplitude1 * amplitude1;

    // Map amplitudes to frequencies (100-400 Hz range)
    const baseFreq = 100;
    const maxFreq = 400;

    // Frequency based on phase
    const phaseNorm = ((phaseDiff % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const freq1 = baseFreq + (phaseNorm / (2 * Math.PI)) * (maxFreq - baseFreq);

    // Create harmonic frequencies
    const freq2 = freq1 * 1.5; // Perfect fifth
    const freq3 = freq1 * 2; // Octave

    // Schedule frequency changes with smooth transitions
    const now = this.audioContext.currentTime;
    const endTime = now + transitionTime;

    // Oscillator 1: Primary frequency
    this.oscillators[0].frequency.exponentialRampToValueAtTime(
      freq1,
      endTime
    );

    // Oscillator 2: Harmonic
    this.oscillators[1].frequency.exponentialRampToValueAtTime(
      freq2,
      endTime
    );

    // Oscillator 3: Octave
    this.oscillators[2].frequency.exponentialRampToValueAtTime(
      freq3,
      endTime
    );

    // Volume control based on amplitudes
    const totalAmplitude = amplitude0 + amplitude1;

    // Gain mapping: amplitude -> volume
    const gain0 = prob0 * 0.3; // 0.3 is max volume per oscillator
    const gain1 = prob1 * 0.3;
    const gain2 = (prob0 * prob1) * 0.2; // Cross-term for modulation

    this.gains[0].gain.exponentialRampToValueAtTime(
      Math.max(0.01, gain0),
      endTime
    );
    this.gains[1].gain.exponentialRampToValueAtTime(
      Math.max(0.01, gain1),
      endTime
    );
    this.gains[2].gain.exponentialRampToValueAtTime(
      Math.max(0.01, gain2),
      endTime
    );

    // Modulate filter frequency based on phase difference
    const filterFreq = 1500 + Math.sin(phaseDiff) * 500;
    this.filter.frequency.exponentialRampToValueAtTime(filterFreq, endTime);

    // Update master volume based on total probability
    const masterVolume = 0.1 * totalAmplitude;
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, masterVolume),
      endTime
    );

    this.currentState = state;
  }

  // Start playing
  play() {
    if (!this.isPlaying && this.audioContext.state === "suspended") {
      this.audioContext.resume();
    }
  }

  // Stop playing
  stop() {
    if (this.isPlaying) {
      // Fade out smoothly
      const now = this.audioContext.currentTime;
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      // After fade out, stop oscillators
      setTimeout(() => {
        this.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch (e) {
            // Already stopped
          }
        });
        this.isPlaying = false;
      }, 500);
    }
  }

  // Get current state
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // Cleanup
  dispose() {
    this.stop();
    this.masterGain.disconnect();
    this.filter.disconnect();
    this.delayLine.disconnect();
  }
}

// Singleton instance
let audioGenerator: QuantumAudioGenerator | null = null;

export function getAudioGenerator(): QuantumAudioGenerator {
  if (!audioGenerator) {
    audioGenerator = new QuantumAudioGenerator();
  }
  return audioGenerator;
}

export function disposeAudioGenerator() {
  if (audioGenerator) {
    audioGenerator.dispose();
    audioGenerator = null;
  }
}
