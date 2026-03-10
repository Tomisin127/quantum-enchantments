// Complex number representation
export interface Complex {
  real: number;
  imag: number;
}

// Parsed quantum state
export interface QuantumState {
  amplitude0: Complex;
  amplitude1: Complex;
  isNormalized: boolean;
  rawInput: string;
  error?: string;
}

// Helper to create complex numbers
export const complex = (real: number, imag: number = 0): Complex => ({
  real,
  imag,
});

// Complex number operations
export const complexMagnitude = (c: Complex): number => {
  return Math.sqrt(c.real * c.real + c.imag * c.imag);
};

export const complexPhase = (c: Complex): number => {
  return Math.atan2(c.imag, c.real);
};

export const complexMultiply = (a: Complex, b: Complex): Complex => ({
  real: a.real * b.real - a.imag * b.imag,
  imag: a.real * b.imag + a.imag * b.real,
});

export const complexDivide = (a: Complex, b: Complex): Complex => {
  const denominator = b.real * b.real + b.imag * b.imag;
  return {
    real: (a.real * b.real + a.imag * b.imag) / denominator,
    imag: (a.imag * b.real - a.real * b.imag) / denominator,
  };
};

export const complexAdd = (a: Complex, b: Complex): Complex => ({
  real: a.real + b.real,
  imag: a.imag + b.imag,
});

// Parse a single amplitude coefficient (e.g., "1", "i", "-0.5", "0.8+0.6i")
function parseAmplitude(input: string): Complex {
  const trimmed = input.trim();

  if (!trimmed) return complex(0);

  // Handle pure imaginary (just "i" or "-i")
  if (trimmed === "i") return complex(0, 1);
  if (trimmed === "-i") return complex(0, -1);

  // Remove spaces
  const normalized = trimmed.replace(/\s+/g, "");

  // Try to match complex number patterns
  // Pattern 1: a+bi or a-bi (e.g., "0.8+0.6i", "1-i")
  const complexPattern = /^([+-]?[\d.]*)\s*([+-])\s*([\d.]*)i?$/;
  const complexMatch = normalized.match(
    /^([+-]?[\d.]+)([+-])([\d.]+)i?$/
  );
  if (complexMatch) {
    const real = parseFloat(complexMatch[1]);
    const sign = complexMatch[2] === "+" ? 1 : -1;
    const imag = sign * parseFloat(complexMatch[3]);
    return complex(real, imag);
  }

  // Pattern 2: just real or just imaginary
  if (normalized.endsWith("i")) {
    const imagPart = normalized.slice(0, -1);
    if (imagPart === "" || imagPart === "+") return complex(0, 1);
    if (imagPart === "-") return complex(0, -1);
    return complex(0, parseFloat(imagPart));
  }

  // Pattern 3: just a real number
  return complex(parseFloat(normalized));
}

// Main parser function
export function parseDiracNotation(input: string): QuantumState {
  try {
    // Remove leading |ψ⟩ = or similar notations
    let cleaned = input
      .replace(/\|ψ⟩\s*=\s*/g, "")
      .replace(/\|psi⟩\s*=\s*/g, "")
      .replace(/\|\psi\⟩\s*=\s*/g, "");

    // Remove outer parentheses
    cleaned = cleaned
      .replace(/^\s*\(\s*/, "")
      .replace(/\s*\)\s*$/, "");

    // Split by + or - (but keep the sign)
    // Find all |0⟩ and |1⟩ basis states with their coefficients
    const basisPattern =
      /([+-]?\s*(?:[^|]*?))\|([0-1])⟩|([+-]?\s*(?:[^|]*?))\|([0-1])>/g;

    let amplitude0 = complex(0);
    let amplitude1 = complex(0);
    let hasMatch = false;

    // Alternative approach: look for patterns like "a|0⟩ + b|1⟩"
    // First try to extract coefficients before basis states
    const parts = cleaned.split(/(?=[\+\-])/);

    for (const part of parts) {
      const trimmedPart = part.trim();
      if (!trimmedPart) continue;

      // Extract basis state (|0⟩ or |1⟩ or |0> or |1>)
      const basisMatch = trimmedPart.match(/\|([0-1])[⟩>]/);
      if (!basisMatch) continue;

      const basis = basisMatch[1];
      hasMatch = true;

      // Extract coefficient (everything before the basis state)
      const coeffPart = trimmedPart.substring(0, basisMatch.index).trim();
      let coeff: Complex;

      if (!coeffPart || coeffPart === "+") {
        coeff = complex(1);
      } else if (coeffPart === "-") {
        coeff = complex(-1);
      } else if (coeffPart === "i") {
        coeff = complex(0, 1);
      } else if (coeffPart === "-i") {
        coeff = complex(0, -1);
      } else {
        // Handle division by √2 or similar
        if (coeffPart.includes("/")) {
          const [num, denom] = coeffPart.split("/");
          const numerator = parseAmplitude(num.trim());
          let denominator: number;

          if (denom.includes("√")) {
            const sqrtVal = parseFloat(denom.replace(/√|√/g, "").trim());
            denominator = Math.sqrt(sqrtVal);
          } else {
            denominator = parseFloat(denom.trim());
          }

          coeff = complexDivide(numerator, complex(denominator));
        } else {
          coeff = parseAmplitude(coeffPart);
        }
      }

      if (basis === "0") {
        amplitude0 = complexAdd(amplitude0, coeff);
      } else {
        amplitude1 = complexAdd(amplitude1, coeff);
      }
    }

    if (!hasMatch) {
      throw new Error(
        'Invalid format. Use: "a|0⟩ + b|1⟩" or "|ψ⟩ = (|0⟩ + |1⟩)/√2"'
      );
    }

    // Check normalization
    const norm0Sq = amplitude0.real * amplitude0.real + amplitude0.imag * amplitude0.imag;
    const norm1Sq = amplitude1.real * amplitude1.real + amplitude1.imag * amplitude1.imag;
    const totalNorm = Math.sqrt(norm0Sq + norm1Sq);

    const isNormalized = Math.abs(totalNorm - 1.0) < 0.01;

    return {
      amplitude0,
      amplitude1,
      isNormalized,
      rawInput: input,
    };
  } catch (error) {
    return {
      amplitude0: complex(0),
      amplitude1: complex(0),
      isNormalized: false,
      rawInput: input,
      error:
        error instanceof Error
          ? error.message
          : "Failed to parse quantum state",
    };
  }
}

// Normalize a quantum state
export function normalizeQuantumState(state: QuantumState): QuantumState {
  const norm0Sq = state.amplitude0.real * state.amplitude0.real + state.amplitude0.imag * state.amplitude0.imag;
  const norm1Sq = state.amplitude1.real * state.amplitude1.real + state.amplitude1.imag * state.amplitude1.imag;
  const totalNorm = Math.sqrt(norm0Sq + norm1Sq);

  if (totalNorm === 0) return state;

  return {
    ...state,
    amplitude0: complexDivide(state.amplitude0, complex(totalNorm)),
    amplitude1: complexDivide(state.amplitude1, complex(totalNorm)),
    isNormalized: true,
  };
}

// Get probability amplitudes (magnitudes squared)
export function getProbabilities(state: QuantumState): {
  prob0: number;
  prob1: number;
} {
  const prob0 =
    state.amplitude0.real * state.amplitude0.real +
    state.amplitude0.imag * state.amplitude0.imag;
  const prob1 =
    state.amplitude1.real * state.amplitude1.real +
    state.amplitude1.imag * state.amplitude1.imag;

  return { prob0, prob1 };
}

// Get phases
export function getPhases(state: QuantumState): {
  phase0: number;
  phase1: number;
} {
  return {
    phase0: Math.atan2(state.amplitude0.imag, state.amplitude0.real),
    phase1: Math.atan2(state.amplitude1.imag, state.amplitude1.real),
  };
}
