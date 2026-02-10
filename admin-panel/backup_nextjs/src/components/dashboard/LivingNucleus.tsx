import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';

export type SystemState = 'stable' | 'alert' | 'critical' | 'learning';

const stateConfig = {
    stable: { color: '#06b6d4', speed: 1.5, distort: 0.3 },
    alert: { color: '#eab308', speed: 3, distort: 0.5 },
    critical: { color: '#ef4444', speed: 8, distort: 0.9 },
    learning: { color: '#a855f7', speed: 2, distort: 0.6 }
};

const AnimatedSphere = ({ state }: { state: SystemState }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const config = stateConfig[state];

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
        }
    });

    return (
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
            <Sphere args={[1, 64, 64]} ref={meshRef} scale={2.2}>
                <MeshDistortMaterial
                    color={config.color}
                    envMapIntensity={0.4}
                    clearcoat={1}
                    clearcoatRoughness={0}
                    metalness={0.1}
                    roughness={0.1}
                    distort={config.distort}
                    speed={config.speed}
                />
            </Sphere>
            <pointLight position={[0, 0, 0]} intensity={2} color={config.color} distance={5} />
        </Float>
    );
};

export default function LivingNucleus({ state }: { state: SystemState }) {
    return (
        <div className="w-full h-[500px] relative">
            <Canvas camera={{ position: [0, 0, 6] }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <AnimatedSphere state={state} />
                <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
            </Canvas>
        </div>
    );
}