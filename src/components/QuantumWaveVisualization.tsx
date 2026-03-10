import React, { useEffect, useRef, memo, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { QuantumState } from "@/lib/diracParser";
import { getProbabilities, getPhases } from "@/lib/diracParser";

interface QuantumWaveVisualizationProps {
  state: QuantumState;
  isAnimating?: boolean;
}

// Wave interference pattern visualization
const WaveScene = memo(
  ({ state, isAnimating = true }: QuantumWaveVisualizationProps) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const timeRef = useRef(0);
    const shaderMaterialRef = useRef<THREE.ShaderMaterial>(null);

    const { camera } = useThree();

    // Shader for quantum wave interference
    const shaderMaterial = useMemo(() => {
      return new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          amp0: { value: 0.5 },
          amp1: { value: 0.5 },
          phase0: { value: 0 },
          phase1: { value: 0 },
        },
        vertexShader: `
          uniform float time;
          uniform float amp0;
          uniform float amp1;
          uniform float phase0;
          uniform float phase1;

          varying float vHeight;
          varying vec3 vColor;
          varying vec3 vPosition;

          void main() {
            vPosition = position;
            
            // Compute distance from center
            float dist = length(position.xz);
            
            // Two-slit interference pattern
            float wave0 = sin(dist * 6.0 - time + phase0) * amp0;
            float wave1 = sin(dist * 8.0 - time * 0.8 + phase1) * amp1;
            
            // Interference creates standing wave pattern
            float interference = wave0 + wave1;
            
            // Modulate height
            vec3 newPos = position;
            newPos.y += interference * 1.5;
            
            vHeight = interference;
            
            // Color based on phase difference and height
            float phaseDiff = (phase1 - phase0);
            vColor = vec3(
              sin(phaseDiff + dist) * 0.5 + 0.5,
              sin(phaseDiff + dist + 2.094) * 0.5 + 0.5,
              sin(phaseDiff + dist + 4.188) * 0.5 + 0.5
            );
            
            gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
          }
        `,
        fragmentShader: `
          varying float vHeight;
          varying vec3 vColor;

          void main() {
            // Height-based coloring with glow
            float brightness = abs(vHeight);
            vec3 finalColor = vColor * (brightness * 0.8 + 0.5);
            
            // Add bright glow for peaks
            if (vHeight > 0.5) {
              finalColor += vec3(1.0, 0.5, 0.0) * brightness;
            } else if (vHeight < -0.5) {
              finalColor += vec3(0.0, 0.5, 1.0) * brightness;
            }
            
            gl_FragColor = vec4(finalColor, 0.85);
          }
        `,
        side: THREE.DoubleSide,
        transparent: true,
        wireframe: false,
      });
    }, []);

    // Update and animate
    useFrame(() => {
      if (!isAnimating) return;

      timeRef.current += 0.016;

      const { prob0, prob1 } = getProbabilities(state);
      const { phase0, phase1 } = getPhases(state);

      if (shaderMaterialRef.current) {
        shaderMaterialRef.current.uniforms.time.value = timeRef.current;
        shaderMaterialRef.current.uniforms.amp0.value = prob0;
        shaderMaterialRef.current.uniforms.amp1.value = prob1;
        shaderMaterialRef.current.uniforms.phase0.value = phase0;
        shaderMaterialRef.current.uniforms.phase1.value = phase1;
      }

      if (meshRef.current) {
        meshRef.current.rotation.z += 0.0003;
      }
    });

    return (
      <group>
        {/* Main wave surface */}
        <mesh ref={meshRef} material={shaderMaterial}>
          <planeGeometry args={[8, 8, 128, 128]} />
        </mesh>

        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1} color={0x00ffff} />
        <pointLight position={[-5, -3, -5]} intensity={0.8} color={0xff00ff} />
      </group>
    );
  }
);

WaveScene.displayName = "WaveScene";

// Canvas wrapper
const QuantumWaveVisualization = memo(
  ({ state, isAnimating = true }: QuantumWaveVisualizationProps) => {
    return (
      <Canvas
        camera={{ position: [0, 6, 0], fov: 50 }}
        style={{ width: "100%", height: "100%" }}
        dpr={[1, 1.5]}
      >
        <WaveScene state={state} isAnimating={isAnimating} />
      </Canvas>
    );
  }
);

QuantumWaveVisualization.displayName = "QuantumWaveVisualization";

export default QuantumWaveVisualization;
