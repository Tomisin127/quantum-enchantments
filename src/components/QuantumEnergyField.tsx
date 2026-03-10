import React, { useEffect, useRef, memo, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { QuantumState } from "@/lib/diracParser";
import { getProbabilities, getPhases } from "@/lib/diracParser";

interface QuantumEnergyFieldProps {
  state: QuantumState;
  isAnimating?: boolean;
}

// Shimmer and glow effect - flowing energy patterns
const EnergyField = memo(
  ({ state, isAnimating = true }: QuantumEnergyFieldProps) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const torusRef = useRef<THREE.Mesh>(null);
    const particlesRef = useRef<THREE.Points>(null);
    const shaderMaterialRef = useRef<THREE.ShaderMaterial>(null);
    const timeRef = useRef(0);

    const { camera } = useThree();

    // Custom shader for quantum wave effect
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
          varying vec3 vPosition;

          void main() {
            vPosition = position;
            
            // Create rippling wave effect based on quantum amplitudes
            float wave1 = sin(position.x * 3.0 + time + phase0) * amp0;
            float wave2 = cos(position.z * 3.0 + time + phase1) * amp1;
            float wave3 = sin((position.x + position.z) * 2.0 + time * 0.7) * 0.3;
            
            vec3 newPos = position;
            newPos.y += (wave1 + wave2 + wave3) * 0.5;
            
            vHeight = wave1 + wave2;
            
            gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
          }
        `,
        fragmentShader: `
          varying float vHeight;
          varying vec3 vPosition;

          void main() {
            // Create iridescent color based on height and position
            float hue = vHeight * 0.5 + length(vPosition) * 0.3;
            
            // Rainbow color shift
            vec3 color = vec3(
              sin(hue + 0.0) * 0.5 + 0.5,
              sin(hue + 2.094) * 0.5 + 0.5,
              sin(hue + 4.188) * 0.5 + 0.5
            );
            
            // Add glow
            float glow = abs(vHeight) * 1.5;
            color += vec3(0.2, 0.5, 1.0) * glow;
            
            gl_FragColor = vec4(color, 0.7);
          }
        `,
        side: THREE.DoubleSide,
        transparent: true,
        wireframe: false,
      });
    }, []);

    // Animated shader update
    useFrame(() => {
      if (!isAnimating) return;

      timeRef.current += 0.016;

      const { prob0, prob1 } = getProbabilities(state);
      const { phase0, phase1 } = getPhases(state);

      // Update shader uniforms
      if (shaderMaterialRef.current) {
        shaderMaterialRef.current.uniforms.time.value = timeRef.current;
        shaderMaterialRef.current.uniforms.amp0.value = prob0;
        shaderMaterialRef.current.uniforms.amp1.value = prob1;
        shaderMaterialRef.current.uniforms.phase0.value = phase0;
        shaderMaterialRef.current.uniforms.phase1.value = phase1;
      }

      // Rotate main mesh
      if (meshRef.current) {
        meshRef.current.rotation.x += 0.001;
        meshRef.current.rotation.z += 0.0005;
      }

      // Pulse torus
      if (torusRef.current) {
        const pulseFactor = Math.sin(timeRef.current * 2) * 0.1 + 1;
        torusRef.current.scale.set(pulseFactor, pulseFactor, pulseFactor);
        torusRef.current.rotation.x = timeRef.current * 0.3;
        torusRef.current.rotation.y = timeRef.current * 0.5;
      }

      // Animate particles
      if (particlesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position
          .array as Float32Array;

        for (let i = 0; i < positions.length; i += 3) {
          const idx = i / 3;
          const angle = (idx / (positions.length / 3)) * Math.PI * 2;
          const radius = 2 + Math.sin(timeRef.current + angle) * 0.5;
          const height = Math.cos(timeRef.current + angle) * prob0;

          positions[i] = Math.cos(angle) * radius;
          positions[i + 1] = height;
          positions[i + 2] = Math.sin(angle) * radius;
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
      }
    });

    return (
      <group>
        {/* Main wave surface */}
        <mesh
          ref={meshRef}
          material={shaderMaterial}
          scale={[2, 1, 2]}
        >
          <icosahedronGeometry args={[1, 16]} />
        </mesh>

        {/* Glowing torus */}
        <mesh ref={torusRef}>
          <torusGeometry args={[2, 0.6, 32, 200]} />
          <meshPhongMaterial
            color={0x00ffff}
            emissive={0x0088ff}
            emissiveIntensity={0.8}
            wireframe={false}
            transparent={true}
            opacity={0.5}
          />
        </mesh>

        {/* Energy particles */}
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={200}
              array={new Float32Array(200 * 3)}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.08}
            sizeAttenuation={true}
            color={0xffff00}
            transparent={true}
            opacity={0.8}
            emissive={0xffaa00}
          />
        </points>

        {/* Ambient lighting */}
        <ambientLight intensity={0.5} color={0xffffff} />
        <pointLight position={[10, 10, 10]} intensity={1} color={0x00ffff} />
        <pointLight position={[-10, -5, -10]} intensity={0.7} color={0xff00ff} />
        <pointLight position={[0, 10, 0]} intensity={0.6} color={0xffff00} />
      </group>
    );
  }
);

EnergyField.displayName = "EnergyField";

// Main canvas component
const QuantumEnergyFieldRenderer = memo(
  ({ state, isAnimating = true }: QuantumEnergyFieldProps) => {
    return (
      <div className="w-full h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 relative overflow-hidden">
        <Canvas
          camera={{ position: [0, 3, 5], fov: 50 }}
          style={{ width: "100%", height: "100%" }}
        >
          <EnergyField state={state} isAnimating={isAnimating} />
        </Canvas>

        {/* Overlay gradient for depth */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-radial from-transparent via-transparent to-slate-950/30" />
      </div>
    );
  }
);

QuantumEnergyFieldRenderer.displayName = "QuantumEnergyFieldRenderer";

export default QuantumEnergyFieldRenderer;
