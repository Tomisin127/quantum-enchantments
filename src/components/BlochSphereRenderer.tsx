import React, { useEffect, useRef, memo, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  GizmoHelper,
  GizmoViewport,
} from "@react-three/drei";
import * as THREE from "three";
import { QuantumState } from "@/lib/diracParser";
import {
  quantumStateToBlochVector,
  phaseToThreeColor,
  generateWaveSurface,
  generateParticleCloud,
  interpolateQuantumState,
} from "@/lib/quantumGeometry";

interface BlochSphereRendererProps {
  state: QuantumState;
  isAnimating?: boolean;
}

// Bloch Sphere Visualization Component
const BlochSphere = memo(({ state, isAnimating = true }: BlochSphereRendererProps) => {
  const sphereRef = useRef<THREE.Group>(null);
  const arrowRef = useRef<THREE.Group>(null);
  const waveRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const prevStateRef = useRef(state);
  const transitionRef = useRef(0);
  const cameraControlsRef = useRef<any>(null);

  const { camera } = useThree();

  // Create shared materials
  const sphereMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: 0x00ffff,
        wireframe: true,
        opacity: 0.15,
        transparent: true,
        emissive: 0x004444,
        emissiveIntensity: 0.3,
      }),
    []
  );

  const arrowMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        emissive: 0xffffff,
        emissiveIntensity: 0.8,
        shininess: 100,
      }),
    []
  );

  const waveMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: 0x00aaff,
        wireframe: false,
        emissive: 0x0055ff,
        emissiveIntensity: 0.4,
        side: THREE.DoubleSide,
        opacity: 0.3,
        transparent: true,
      }),
    []
  );

  // Animation loop
  useFrame(() => {
    if (!isAnimating) return;

    // Handle state transitions smoothly
    if (prevStateRef.current !== state) {
      transitionRef.current = Math.min(transitionRef.current + 0.016 * 2, 1); // 0.5s transition
    } else {
      transitionRef.current = 0;
    }

    // Interpolate between states
    const displayState =
      transitionRef.current < 1
        ? interpolateQuantumState(
            prevStateRef.current,
            state,
            transitionRef.current
          )
        : state;

    const blochVec = quantumStateToBlochVector(displayState);

    // Update arrow position and rotation
    if (arrowRef.current) {
      const arrowLength = 1;
      const direction = new THREE.Vector3(blochVec.x, blochVec.y, blochVec.z);
      const distance = direction.length();

      arrowRef.current.position.set(0, 0, 0);

      if (distance > 0.01) {
        direction.normalize();
        arrowRef.current.lookAt(
          direction.x * arrowLength,
          direction.y * arrowLength,
          direction.z * arrowLength
        );
      }

      // Scale based on magnitude
      arrowRef.current.scale.z = Math.max(0.1, distance);

      // Update color based on phase
      const color = phaseToThreeColor(blochVec.phase);
      if (arrowRef.current.children[0]) {
        (arrowRef.current.children[0] as THREE.Mesh).material =
          new THREE.MeshPhongMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.6,
            shininess: 100,
          });
      }
    }

    // Update wave surface
    if (waveRef.current) {
      const waveSurface = generateWaveSurface(displayState, 16);
      const geometry = waveRef.current.geometry as THREE.BufferGeometry;
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(waveSurface.positions, 3)
      );
      geometry.setIndex(new THREE.BufferAttribute(waveSurface.indices, 1));
      geometry.computeVertexNormals();
    }

    // Update particles
    if (particlesRef.current) {
      const particleCloud = generateParticleCloud(displayState, 500);
      const geometry = particlesRef.current.geometry as THREE.BufferGeometry;
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particleCloud, 3)
      );
    }

    // Auto-rotate camera when idle
    if (cameraControlsRef.current) {
      const controls = cameraControlsRef.current;
      if (
        !controls.isUserInteracting &&
        isAnimating
      ) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2;
      }
    }

    // Update previous state if transition is complete
    if (transitionRef.current >= 1 && prevStateRef.current !== state) {
      prevStateRef.current = state;
      transitionRef.current = 0;
    }
  });

  return (
    <group ref={sphereRef}>
      {/* Bloch Sphere */}
      <mesh material={sphereMaterial}>
        <sphereGeometry args={[1, 32, 32]} />
      </mesh>

      {/* Coordinate Axes */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([-1.3, 0, 0, 1.3, 0, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={0xff4444} opacity={0.3} transparent />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, -1.3, 0, 0, 1.3, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={0x44ff44} opacity={0.3} transparent />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, 0, -1.3, 0, 0, 1.3])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={0x4444ff} opacity={0.3} transparent />
      </line>

      {/* State Vector Arrow */}
      <group ref={arrowRef}>
        <mesh material={arrowMaterial} position={[0, 0, 0.5]}>
          <coneGeometry args={[0.15, 0.3, 16]} />
        </mesh>
        <mesh material={arrowMaterial}>
          <cylinderGeometry args={[0.05, 0.05, 1, 16]} />
        </mesh>
      </group>

      {/* Wave Surface */}
      <mesh ref={waveRef} material={waveMaterial}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={33 * 33}
            array={new Float32Array(33 * 33 * 3)}
            itemSize={3}
          />
        </bufferGeometry>
      </mesh>

      {/* Particle Cloud */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={500}
            array={new Float32Array(500 * 3)}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.02}
          sizeAttenuation={true}
          color={0x00ffff}
          transparent
          opacity={0.6}
          emissive={0x0088ff}
        />
      </points>

      {/* Lighting */}
      <ambientLight intensity={0.6} color={0xffffff} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color={0xffffff} />
      <pointLight position={[-10, -10, -5]} intensity={0.4} color={0x0088ff} />
    </group>
  );
});

BlochSphere.displayName = "BlochSphere";

// Main Canvas Component
const BlochSphereRenderer = memo(({ state, isAnimating = true }: BlochSphereRendererProps) => {
  return (
    <div className="w-full h-full min-h-[500px] bg-gradient-to-b from-slate-900 to-slate-950 rounded-lg overflow-hidden border border-cyan-500/20">
      <Canvas
        camera={{ position: [2, 2, 2.5], fov: 45 }}
        style={{ width: "100%", height: "100%" }}
      >
        <PerspectiveCamera makeDefault position={[2, 2, 2.5]} fov={45} />
        <BlochSphere state={state} isAnimating={isAnimating} />
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          autoRotate={true}
          autoRotateSpeed={2}
        />
      </Canvas>
    </div>
  );
});

BlochSphereRenderer.displayName = "BlochSphereRenderer";

export default BlochSphereRenderer;
