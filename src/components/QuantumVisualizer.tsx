import React, { useState, useEffect, useCallback, memo } from "react";
import { QuantumState, complex } from "@/lib/diracParser";
import {
  getProbabilities,
  getPhases,
  complexMagnitude,
} from "@/lib/diracParser";
import { getAudioGenerator, disposeAudioGenerator } from "@/lib/quantumAudio";
import DiracInputField from "./DiracInputField";
import BlochSphereRenderer from "./BlochSphereRenderer";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

// Default state: |0⟩
const DEFAULT_STATE: QuantumState = {
  amplitude0: complex(1, 0),
  amplitude1: complex(0, 0),
  isNormalized: true,
  rawInput: "|0⟩",
};

interface QuantumVisualizerProps {
  onStateChange?: (state: QuantumState) => void;
}

const QuantumVisualizer = memo(({ onStateChange }: QuantumVisualizerProps) => {
  const [currentState, setCurrentState] = useState<QuantumState>(DEFAULT_STATE);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showInfo, setShowInfo] = useState(true);

  // Initialize audio generator on mount
  useEffect(() => {
    const audioGen = getAudioGenerator();
    return () => {
      // Don't dispose on unmount, keep audio playing
    };
  }, []);

  // Handle state changes from input
  const handleStateChange = useCallback((newState: QuantumState) => {
    setCurrentState(newState);
    onStateChange?.(newState);

    // Update audio
    if (isAudioPlaying) {
      const audioGen = getAudioGenerator();
      audioGen.updateState(newState, 0.5);
    }
  }, [isAudioPlaying, onStateChange]);

  // Toggle audio playback
  const toggleAudio = useCallback(() => {
    const audioGen = getAudioGenerator();

    if (isAudioPlaying) {
      audioGen.stop();
      setIsAudioPlaying(false);
    } else {
      audioGen.play();
      audioGen.updateState(currentState, 0);
      setIsAudioPlaying(true);
    }
  }, [isAudioPlaying, currentState]);

  // Calculate display values
  const { prob0, prob1 } = getProbabilities(currentState);
  const { phase0, phase1 } = getPhases(currentState);
  const phaseDiff = phase1 - phase0;

  const mag0 = complexMagnitude(currentState.amplitude0);
  const mag1 = complexMagnitude(currentState.amplitude1);

  return (
    <div className="w-full space-y-8">
      {/* Input Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true, margin: "-100px" }}
        className="bg-card border border-border rounded-xl p-8"
      >
        <h3 className="font-display text-2xl font-bold mb-6 text-primary">
          Enter Quantum State
        </h3>
        <DiracInputField onStateChange={handleStateChange} initialValue="|0⟩" />
      </motion.div>

      {/* Main Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-2xl font-bold text-primary">
            Bloch Sphere Visualization
          </h3>
          <Button
            onClick={toggleAudio}
            variant={isAudioPlaying ? "default" : "outline"}
            size="sm"
            className="flex items-center gap-2"
          >
            {isAudioPlaying ? (
              <>
                <VolumeX className="w-4 h-4" />
                Mute Audio
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                Play Audio
              </>
            )}
          </Button>
        </div>

        <BlochSphereRenderer state={currentState} isAnimating={true} />
      </motion.div>

      {/* State Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {/* Amplitudes Card */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h4 className="font-display text-lg font-bold mb-4 text-accent">
            State Amplitudes
          </h4>
          <div className="space-y-3 font-mono text-sm">
            <div>
              <p className="text-muted-foreground mb-1">α (|0⟩ amplitude)</p>
              <p className="text-primary">
                {currentState.amplitude0.real.toFixed(4)}
                {currentState.amplitude0.imag >= 0 ? "+" : ""}
                {currentState.amplitude0.imag.toFixed(4)}i
              </p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">β (|1⟩ amplitude)</p>
              <p className="text-primary">
                {currentState.amplitude1.real.toFixed(4)}
                {currentState.amplitude1.imag >= 0 ? "+" : ""}
                {currentState.amplitude1.imag.toFixed(4)}i
              </p>
            </div>
          </div>
        </div>

        {/* Probabilities Card */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h4 className="font-display text-lg font-bold mb-4 text-accent">
            Probabilities & Phase
          </h4>
          <div className="space-y-3">
            <div>
              <p className="text-muted-foreground text-sm mb-1">P(|0⟩)</p>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-cyan-500 h-full transition-all duration-500"
                  style={{ width: `${prob0 * 100}%` }}
                />
              </div>
              <p className="text-sm text-primary mt-1">
                {(prob0 * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm mb-1">P(|1⟩)</p>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-yellow-500 h-full transition-all duration-500"
                  style={{ width: `${prob1 * 100}%` }}
                />
              </div>
              <p className="text-sm text-primary mt-1">
                {(prob1 * 100).toFixed(1)}%
              </p>
            </div>
            <div className="pt-2 font-mono text-xs text-muted-foreground">
              <p>Phase Diff: {(phaseDiff * (180 / Math.PI)).toFixed(1)}°</p>
              <p>Normalized: {currentState.isNormalized ? "✓" : "✗"}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Info Section */}
      {showInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true, margin: "-100px" }}
          className="bg-card border border-accent/20 rounded-xl p-8"
        >
          <h4 className="font-display text-lg font-bold mb-4 text-accent">
            About the Quantum Visualizer
          </h4>
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              The <span className="text-primary font-semibold">Bloch Sphere</span>{" "}
              is a geometric representation of a single qubit quantum state. Every
              point on the sphere represents a unique quantum state.
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <span className="text-primary">State Vector (Arrow)</span>: Points
                from the center to your quantum state
              </li>
              <li>
                <span className="text-primary">Wave Surface</span>: Oscillates
                based on phase difference and interference
              </li>
              <li>
                <span className="text-primary">Particles</span>: Distributed
                according to probability amplitudes
              </li>
              <li>
                <span className="text-primary">Color</span>: Shifts based on the
                complex phase of the quantum state
              </li>
            </ul>
            <p className="pt-2">
              The <span className="text-primary font-semibold">quantum audio</span>{" "}
              maps the state to ambient sound: amplitude controls volume, phase
              controls pitch, and state changes create smooth transitions in the
              evolving sound.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowInfo(false)}
            className="mt-4"
          >
            Dismiss
          </Button>
        </motion.div>
      )}
    </div>
  );
});

QuantumVisualizer.displayName = "QuantumVisualizer";

export default QuantumVisualizer;
