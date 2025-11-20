import { useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCoinTexture } from '../utils/TextureGenerator';
import { Text } from '@react-three/drei';

export default function Coins({ coins, playerRef, onCollect }) {
    const texture = useMemo(() => createCoinTexture(), []);

    // Effects (Particles/Text) - Local state is fine for ephemeral effects
    const [effects, setEffects] = useState([]);

    useFrame((state, delta) => {
        if (!playerRef.current) return;

        const playerPos = playerRef.current.position;

        // Check collisions for active coins
        coins.forEach(coin => {
            if (!coin.active) return;
            const dist = coin.position.distanceTo(playerPos);
            if (dist < 2.5) {
                onCollect(coin.id);
                // Trigger effect
                setEffects(prev => [...prev, {
                    id: Math.random(),
                    position: coin.position.clone(),
                    age: 0
                }]);
            }
        });

        // Update effects
        setEffects(prev => prev.map(e => ({ ...e, age: e.age + delta })).filter(e => e.age < 1));
    });

    return (
        <group>
            {coins.map(coin => coin.active && (
                <group key={coin.id} position={coin.position}>
                    {/* Coin Mesh: Rotated 90 deg on X to stand up, Spin on Y (Global) */}
                    <mesh rotation={[Math.PI / 2, 0, Date.now() * 0.001]} >
                        <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                        <meshStandardMaterial map={texture} metalness={0.8} roughness={0.2} color="#ffd700" />
                        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                            <torusGeometry args={[0.4, 0.05, 16, 32]} />
                            <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.5} />
                        </mesh>
                    </mesh>
                </group>
            ))}

            {effects.map(e => (
                <group key={e.id} position={e.position}>
                    <mesh scale={[1 + e.age * 5, 1 + e.age * 5, 1 + e.age * 5]}>
                        <ringGeometry args={[0.5, 0.6, 32]} />
                        <meshBasicMaterial color="#ffd700" transparent opacity={1 - e.age} side={THREE.DoubleSide} />
                    </mesh>
                    <Text
                        position={[0, 1 + e.age * 2, 0]}
                        fontSize={1}
                        color="#ffd700"
                        anchorX="center"
                        anchorY="middle"
                        fillOpacity={1 - e.age}
                    >
                        +100
                    </Text>
                </group>
            ))}
        </group>
    );
}
