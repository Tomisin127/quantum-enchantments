import { QuantumState, complexPhase, complexMagnitude } from "./diracParser";
import * as THREE from "three";

// Convert a quantum state to a point on the Bloch sphere
export function quantumStateToBlochVector(state: QuantumState): {
  x: number;
  y: number;
  z: number;
  phase: number;
} {
  const alpha = state.amplitude0;
  const beta = state.amplitude1;

  // Bloch sphere coordinates using the standard formula
  // x = 2 * Re(α* β)
  // y = 2 * Im(α* β)
  // z = |α|² - |β|²

  const alphaMag = complexMagnitude(alpha);
  const betaMag = complexMagnitude(beta);

  // α* (conjugate of α)
  const alphaConj = { real: alpha.real, imag: -alpha.imag };

  // α* * β
  const product = {
    real: alphaConj.real * beta.real - alphaConj.imag * beta.imag,
    imag: alphaConj.real * beta.imag + alphaConj.imag * beta.real,
  };

  const x = 2 * product.real;
  const y = 2 * product.imag;
  const z = alphaMag * alphaMag - betaMag * betaMag;

  const phase = complexPhase(beta) - complexPhase(alpha);

  return { x, y, z, phase };
}

// Phase to RGB color mapping
export function phaseToColor(phase: number): {
  r: number;
  g: number;
  b: number;
} {
  // Normalize phase to 0-360
  let normalizedPhase = (phase * (180 / Math.PI) + 360) % 360;

  // Map phase to hue (0-360) and convert to RGB
  // This creates a rainbow color wheel effect
  const hue = normalizedPhase;
  const saturation = 0.8;
  const lightness = 0.5;

  return hslToRgb(hue, saturation, lightness);
}

// HSL to RGB conversion
function hslToRgb(
  h: number,
  s: number,
  l: number
): { r: number; g: number; b: number } {
  h = h / 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return { r, g, b };
}

// Generate interference wave surface
export function generateWaveSurface(
  state: QuantumState,
  segments: number = 32
): {
  positions: Float32Array;
  indices: Uint32Array;
} {
  const positions: number[] = [];
  const indices: number[] = [];

  const { phase: phaseDiff } = quantumStateToBlochVector(state);
  const amplitude0 = complexMagnitude(state.amplitude0);
  const amplitude1 = complexMagnitude(state.amplitude1);

  // Create a sphere with wave deformation
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI;

    for (let j = 0; j <= segments; j++) {
      const phi = (j / segments) * Math.PI * 2;

      // Base spherical coordinates
      let x = Math.sin(theta) * Math.cos(phi);
      let y = Math.sin(theta) * Math.sin(phi);
      let z = Math.cos(theta);

      // Apply wave deformation based on quantum state
      const waveFrequency = Math.abs(phaseDiff);
      const waveAmplitude =
        0.2 * (amplitude0 * amplitude1); // Modulate by probability product
      const waveDeformation =
        waveAmplitude * Math.sin(waveFrequency * theta + waveFrequency * phi);

      // Normalize and apply deformation
      const r = 1 + waveDeformation;
      x *= r;
      y *= r;
      z *= r;

      positions.push(x, y, z);
    }
  }

  // Generate indices for the surface
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * (segments + 1) + j;
      const b = a + 1;
      const c = a + (segments + 1);
      const d = c + 1;

      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  return {
    positions: new Float32Array(positions),
    indices: new Uint32Array(indices),
  };
}

// Generate particle cloud positions
export function generateParticleCloud(
  state: QuantumState,
  count: number = 1000
): Float32Array {
  const positions = new Float32Array(count * 3);
  const { x, y, z } = quantumStateToBlochVector(state);

  const amplitude0 = complexMagnitude(state.amplitude0);
  const amplitude1 = complexMagnitude(state.amplitude1);

  for (let i = 0; i < count; i++) {
    // Generate random point in sphere
    const u = Math.random();
    const v = Math.random();
    const w = Math.random();

    // Convert to Cartesian coordinates
    const theta = Math.acos(2 * u - 1);
    const phi = 2 * Math.PI * v;
    const r = Math.cbrt(w); // Cube root for uniform distribution

    let px = r * Math.sin(theta) * Math.cos(phi);
    let py = r * Math.sin(theta) * Math.sin(phi);
    let pz = r * Math.cos(theta);

    // Bias particle distribution toward the state vector
    const stateWeight = 0.7;
    px = px * (1 - stateWeight) + x * stateWeight;
    py = py * (1 - stateWeight) + y * stateWeight;
    pz = pz * (1 - stateWeight) + z * stateWeight;

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;
  }

  return positions;
}

// Get particle brightness (based on probability amplitude)
export function getParticleBrightness(
  state: QuantumState
): { brightness0: number; brightness1: number } {
  const amplitude0 = complexMagnitude(state.amplitude0);
  const amplitude1 = complexMagnitude(state.amplitude1);

  return {
    brightness0: amplitude0 * amplitude0,
    brightness1: amplitude1 * amplitude1,
  };
}

// Interpolate between two quantum states smoothly
export function interpolateQuantumState(
  from: QuantumState,
  to: QuantumState,
  t: number
): QuantumState {
  // Linear interpolation in amplitude space
  const t_clamp = Math.max(0, Math.min(1, t));

  return {
    amplitude0: {
      real:
        from.amplitude0.real +
        (to.amplitude0.real - from.amplitude0.real) * t_clamp,
      imag:
        from.amplitude0.imag +
        (to.amplitude0.imag - from.amplitude0.imag) * t_clamp,
    },
    amplitude1: {
      real:
        from.amplitude1.real +
        (to.amplitude1.real - from.amplitude1.real) * t_clamp,
      imag:
        from.amplitude1.imag +
        (to.amplitude1.imag - from.amplitude1.imag) * t_clamp,
    },
    isNormalized: from.isNormalized && to.isNormalized,
    rawInput: to.rawInput,
  };
}

// Create a THREE.Color from phase
export function phaseToThreeColor(phase: number): THREE.Color {
  const { r, g, b } = phaseToColor(phase);
  return new THREE.Color(r, g, b);
}
