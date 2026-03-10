import React, { useState, useEffect, useCallback, memo } from "react";
import { QuantumState } from "@/lib/diracParser";
import {
  getProbabilities,
  getPhases,
  complexMagnitude,
} from "@/lib/diracParser";
import { getAudioGenerator } from "@/lib/quantumAudio";
import DiracInputField from "./DiracInputField";
import QuantumEnergyFieldRenderer from "./QuantumEnergyField";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_STATE: QuantumState = {
  amplitude0: { real: 1, imag: 0 },
  amplitude1: { real: 0, imag: 0 },
  isNormalized: true,
  rawInput: "|0⟩",
};

interface QuantumVisualizerV2Props {
  onStateChange?: (state: QuantumState) => void;
}

const QuantumVisualizerV2 = memo(
  ({ onStateChange }: QuantumVisualizerV2Props) => {
    const [currentState, setCurrentState] = useState<QuantumState>(DEFAULT_STATE);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [showControls, setShowControls] = useState(true);

    // Initialize audio generator on mount
    useEffect(() => {
      const audioGen = getAudioGenerator();
      return () => {
        // Keep audio playing when component unmounts
      };
    }, []);

    // Handle state changes from input
    const handleStateChange = useCallback(
      (newState: QuantumState) => {
        setCurrentState(newState);
        onStateChange?.(newState);

        // Update audio
        if (isAudioPlaying) {
          const audioGen = getAudioGenerator();
          audioGen.updateState(newState, 0.5);
        }
      },
      [isAudioPlaying, onStateChange]
    );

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

    return (
      <div className="w-full h-full fixed inset-0 flex flex-col bg-slate-950">
        {/* Full-screen visualization */}
        <div className="flex-1 relative">
          <QuantumEnergyFieldRenderer
            state={currentState}
            isAnimating={true}
          />

          {/* Top control bar */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-0 left-0 right-0 bg-gradient-to-b from-slate-950/80 to-transparent p-6 z-10"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="font-display text-3xl font-bold text-white">
                  Quantum State Explorer
                </h1>
                <p className="text-cyan-400/70 text-sm mt-1">
                  Enter Dirac notation • Real-time 3D • Generative Audio
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={toggleAudio}
                  variant={isAudioPlaying ? "default" : "outline"}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {isAudioPlaying ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      Mute
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      Play Audio
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => setShowInfo(!showInfo)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Info className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Input panel - left side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-950/95 to-transparent p-6 z-10"
          >
            <div className="max-w-7xl mx-auto">
              <div className="mb-4">
                <p className="text-sm text-gray-400 mb-3">
                  Enter quantum state in Dirac notation:
                </p>
              </div>
              <DiracInputField
                onStateChange={handleStateChange}
                initialValue={"|0⟩"}
              />

              {/* State info cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                <div className="bg-slate-900/60 border border-cyan-500/30 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">P(|0⟩)</p>
                  <p className="text-xl font-bold text-cyan-400">
                    {(prob0 * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-slate-900/60 border border-yellow-500/30 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">P(|1⟩)</p>
                  <p className="text-xl font-bold text-yellow-400">
                    {(prob1 * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-slate-900/60 border border-purple-500/30 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Phase Diff</p>
                  <p className="text-xl font-bold text-purple-400">
                    {(phaseDiff * (180 / Math.PI)).toFixed(0)}°
                  </p>
                </div>

                <div className="bg-slate-900/60 border border-green-500/30 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <p className="text-xl font-bold text-green-400">
                    {currentState.isNormalized ? "✓" : "✗"}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Info overlay */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
              onClick={() => setShowInfo(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-cyan-500/30 rounded-xl p-8 max-w-2xl w-full"
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white mb-2">
                      Quantum State Explorer
                    </h2>
                    <p className="text-cyan-400/70">
                      Visualize quantum superposition in 3D
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowInfo(false)}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4 text-sm text-gray-300">
                  <div>
                    <h3 className="font-bold text-cyan-400 mb-1">
                      Input Format
                    </h3>
                    <p>
                      Enter superposition states like: |0⟩, |1⟩, (|0⟩ + |1⟩)/√2, 0.8|0⟩ + 0.6|1⟩, (|0⟩ + i|1⟩)/√2
                    </p>
                  </div>

                  <div>
                    <h3 className="font-bold text-cyan-400 mb-1">
                      The Visualization
                    </h3>
                    <p>
                      A flowing 3D energy field that morphs based on your
                      quantum state. The shape, flow, and color shifts represent
                      amplitude probabilities and phase relationships.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-bold text-cyan-400 mb-1">
                      Audio Experience
                    </h3>
                    <p>
                      Generative ambient music maps quantum properties to sound:
                      Phase controls pitch, amplitude controls volume, and state
                      changes create smooth musical transitions.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    <h3 className="font-bold text-gray-400 text-xs mb-2">
                      CURRENT STATE
                    </h3>
                    <div className="bg-slate-950 rounded p-3 font-mono text-xs">
                      <p>α = {currentState.amplitude0.real.toFixed(4)} {currentState.amplitude0.imag >= 0 ? '+' : ''} {currentState.amplitude0.imag.toFixed(4)}i</p>
                      <p>β = {currentState.amplitude1.real.toFixed(4)} {currentState.amplitude1.imag >= 0 ? '+' : ''} {currentState.amplitude1.imag.toFixed(4)}i</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

QuantumVisualizerV2.displayName = "QuantumVisualizerV2";

export default QuantumVisualizerV2;
