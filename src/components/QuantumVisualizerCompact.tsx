import React, { useState, useEffect, useCallback, memo } from "react";
import { QuantumState } from "@/lib/diracParser";
import {
  getProbabilities,
  getPhases,
} from "@/lib/diracParser";
import { getAudioGenerator } from "@/lib/quantumAudio";
import DiracInputField from "./DiracInputField";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import QuantumWaveVisualization from "./QuantumWaveVisualization";

const DEFAULT_STATE: QuantumState = {
  amplitude0: { real: 1, imag: 0 },
  amplitude1: { real: 0, imag: 0 },
  isNormalized: true,
  rawInput: "|0⟩",
};

interface QuantumVisualizerCompactProps {
  onStateChange?: (state: QuantumState) => void;
}

const QuantumVisualizerCompact = memo(
  ({ onStateChange }: QuantumVisualizerCompactProps) => {
    const [currentState, setCurrentState] = useState<QuantumState>(DEFAULT_STATE);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [showInfo, setShowInfo] = useState(false);

    useEffect(() => {
      const audioGen = getAudioGenerator();
      return () => {
        // Cleanup
      };
    }, []);

    const handleStateChange = useCallback(
      (newState: QuantumState) => {
        setCurrentState(newState);
        onStateChange?.(newState);

        if (isAudioPlaying) {
          const audioGen = getAudioGenerator();
          audioGen.updateState(newState, 0.5);
        }
      },
      [isAudioPlaying, onStateChange]
    );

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

    const { prob0, prob1 } = getProbabilities(currentState);
    const { phase0, phase1 } = getPhases(currentState);
    const phaseDiff = phase1 - phase0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="mt-24 space-y-6"
      >
        {/* Header */}
        <div className="mb-8">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            <span className="text-accent text-glow-gold">Dirac</span> Quantum Visualizer
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
            Explore quantum states in an interactive 3D visualization. Enter Dirac notation 
            to watch your quantum state come alive, complete with procedural ambient music 
            that evolves with your quantum state.
          </p>
        </div>

        {/* Main container - bounded size */}
        <div className="relative rounded-2xl overflow-hidden border border-border bg-gradient-to-b from-slate-950 via-blue-900/20 to-slate-950 backdrop-blur-sm">
          {/* 3D Visualization - Bounded height with proper canvas sizing */}
          <div className="relative w-full" style={{ height: "380px" }}>
            <QuantumWaveVisualization
              state={currentState}
              isAnimating={true}
            />

            {/* Gradient overlay on edges */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/30 to-transparent" />
          </div>

          {/* Control panel below visualization */}
          <div className="bg-card/80 backdrop-blur-md border-t border-border p-6 space-y-6">
            {/* Input Field */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Enter Dirac Notation
              </label>
              <DiracInputField onStateChange={handleStateChange} />
            </div>

            {/* State Information Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                  |0⟩ Amplitude
                </p>
                <p className="text-lg font-mono font-bold text-accent">
                  {currentState.amplitude0.real.toFixed(2)}
                  {currentState.amplitude0.imag !== 0 && 
                    (currentState.amplitude0.imag > 0 ? '+' : '') + 
                    currentState.amplitude0.imag.toFixed(2) + 'i'
                  }
                </p>
              </div>

              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                  |1⟩ Amplitude
                </p>
                <p className="text-lg font-mono font-bold text-cyan-400">
                  {currentState.amplitude1.real.toFixed(2)}
                  {currentState.amplitude1.imag !== 0 && 
                    (currentState.amplitude1.imag > 0 ? '+' : '') + 
                    currentState.amplitude1.imag.toFixed(2) + 'i'
                  }
                </p>
              </div>

              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                  Prob |0⟩
                </p>
                <p className="text-lg font-mono font-bold text-accent">
                  {(prob0 * 100).toFixed(1)}%
                </p>
                <div className="w-full h-1.5 bg-background rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-accent to-accent/50 transition-all duration-300"
                    style={{ width: `${prob0 * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                  Prob |1⟩
                </p>
                <p className="text-lg font-mono font-bold text-cyan-400">
                  {(prob1 * 100).toFixed(1)}%
                </p>
                <div className="w-full h-1.5 bg-background rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-cyan-400/50 transition-all duration-300"
                    style={{ width: `${prob1 * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Controls Row */}
            <div className="flex items-center gap-3 pt-4 border-t border-border/50">
              <Button
                onClick={toggleAudio}
                variant="default"
                size="sm"
                className="gap-2"
              >
                {isAudioPlaying ? (
                  <>
                    <Volume2 className="w-4 h-4" />
                    Audio On
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4" />
                    Audio Off
                  </>
                )}
              </Button>

              <Button
                onClick={() => setShowInfo(!showInfo)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Info className="w-4 h-4" />
                Info
              </Button>

              {showInfo && (
                <div className="text-xs text-muted-foreground">
                  Try: "(|0⟩ + |1⟩)/√2" or "(|0⟩ + i|1⟩)/√2"
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Phase difference info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-lg p-4"
        >
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Phase Difference:</span>{" "}
            {(phaseDiff * (180 / Math.PI)).toFixed(1)}°
          </p>
        </motion.div>
      </motion.div>
    );
  }
);

QuantumVisualizerCompact.displayName = "QuantumVisualizerCompact";

export default QuantumVisualizerCompact;
