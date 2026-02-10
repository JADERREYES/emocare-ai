import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, Text, useTexture } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { NucleusState } from './NucleusState';
import { ParticleSystem } from './ParticleSystem';
import { EnergyField } from './EnergyField';

const STATE_CONFIG = {
    stable: {
        color: new THREE.Color('#0ea5e9'),
        speed: 0.5,
        distortion: 0.3,
        glowIntensity: 1.5,
        particleCount: 500,
        pulseFrequency: 2.5
    },
    alert: {
        color: new THREE.Color('#eab308'),
        speed: 1.2,
        distortion: 0.6,
        glowIntensity: 2.5,
        particleCount: 800,
        pulseFrequency: 1.5
    },
    critical: {
        color: new THREE.Color('#ef4444'),
        speed: 2.0,
        distortion: 0.9,
        glowIntensity: 4.0,
        particleCount: 1200,
        pulseFrequency: 0.8
    },
    learning: {
        color: new THREE.Color('#8b5cf6'),
        speed: 0.8,
        distortion: 0.4,
        glowIntensity: 2.0,
        particleCount: 600,
        pulseFrequency: 1.8
    }
};

interface Nucleus3DProps {
    state: NucleusState;
    emotionData?: EmotionMetrics;
    onInteraction?: (action: string) => void;
}

export function Nucleus3D({ state, emotionData, onInteraction }: Nucleus3DProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const timeRef = useRef(0);
    const config = STATE_CONFIG[state];

    const noiseTexture = useTexture('/assets/textures/energy-noise.png');

    // Shader personalizado para el efecto energético
    const material = useMemo(() => {
        return new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColor: { value: config.color },
                uIntensity: { value: config.glowIntensity },
                uNoise: { value: noiseTexture }
            },
            vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform sampler2D uNoise;
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
          // Ruido procedural
          vec2 noiseUV = vUv * 2.0 + uTime * 0.1;
          float noise = texture2D(uNoise, noiseUV).r;
          
          // Gradiente radial
          float dist = length(vUv - 0.5);
          float alpha = smoothstep(0.5, 0.0, dist);
          
          // Efecto de pulso
          float pulse = sin(uTime * 2.0) * 0.5 + 0.5;
          
          // Color final con brillo
          vec3 finalColor = uColor * (1.0 + uIntensity * pulse);
          float finalAlpha = alpha * (0.8 + 0.2 * noise);
          
          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
    }, [config, noiseTexture]);

    useFrame((state) => {
        timeRef.current += 0.016;

        if (meshRef.current) {
            // Animación de rotación y pulso
            meshRef.current.rotation.y = timeRef.current * config.speed * 0.5;
            meshRef.current.rotation.x = Math.sin(timeRef.current * 0.3) * 0.1;

            // Pulsación basada en el estado
            const pulse = Math.sin(timeRef.current * config.pulseFrequency) * 0.1 + 1.0;
            meshRef.current.scale.setScalar(pulse);

            // Actualizar uniformes del shader
            if (material.uniforms) {
                material.uniforms.uTime.value = timeRef.current;
                material.uniforms.uIntensity.value = config.glowIntensity;
            }
        }
    });

    return (
        <group>
            {/* Núcleo principal */}
            <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <mesh ref={meshRef} castShadow receiveShadow>
                    <sphereGeometry args={[2, 64, 64]} />
                    <primitive object={material} attach="material" />
                </mesh>
            </Float>

            {/* Sistema de partículas */}
            <ParticleSystem
                count={config.particleCount}
                color={config.color}
                speed={config.speed}
            />

            {/* Campo energético */}
            <EnergyField
                intensity={config.glowIntensity}
                state={state}
                emotionData={emotionData}
            />

            {/* Holograma de datos */}
            {emotionData && (
                <Text
                    position={[0, 3, 0]}
                    fontSize={0.4}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {`${emotionData.activeUsers} usuarios activos`}
                </Text>
            )}

            {/* Anillos orbitales */}
            <RingSystem state={state} count={3} />
        </group>
    );
}

function RingSystem({ state, count }: { state: NucleusState; count: number }) {
    const rings = useMemo(() => {
        return Array.from({ length: count }).map((_, i) => ({
            radius: 3 + i * 0.8,
            speed: 0.2 + i * 0.1,
            thickness: 0.02
        }));
    }, [count]);

    return (
        <group>
            {rings.map((ring, i) => (
                <Ring key={i} {...ring} state={state} />
            ))}
        </group>
    );
}

function Ring({ radius, speed, thickness, state }: any) {
    const ringRef = useRef<THREE.Mesh>(null);
    const timeRef = useRef(0);

    useFrame(() => {
        timeRef.current += speed * 0.01;
        if (ringRef.current) {
            ringRef.current.rotation.y = timeRef.current;
        }
    });

    const color = STATE_CONFIG[state].color;

    return (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius, thickness, 16, 100]} />
            <meshBasicMaterial
                color={color}
                transparent
                opacity={0.3}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
}