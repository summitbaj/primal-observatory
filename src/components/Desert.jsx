import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { createSandTexture, createFalconTexture } from '../utils/TextureGenerator';
import { Cloud, Sky } from '@react-three/drei';
import Temple from './Temple';

export default function Desert({ onTreesLoaded, onWallsLoaded }) {
    const sandTexture = useMemo(() => createSandTexture(), []);
    const falconTexture = useMemo(() => createFalconTexture(), []);

    // Procedural Trees
    const treeCount = 100;
    const trees = useMemo(() => {
        const temp = [];
        for (let i = 0; i < treeCount; i++) {
            const x = (Math.random() - 0.5) * 1000;
            const z = (Math.random() - 0.5) * 1000;
            // Avoid center spawn and Temple area
            if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;
            if (x > -130 && x < -70 && z > 70 && z < 130) continue; // Temple area

            const scale = 0.5 + Math.random() * 1;
            temp.push({ position: [x, 0, z], scale, radius: 2 * scale });
        }
        return temp;
    }, []);

    // Temple Walls Collision Data
    // Temple at [-100, 0, 100], Width 40, Depth 60
    const walls = useMemo(() => [
        { min: [-122, 0, 70], max: [-118, 15, 130] }, // Left Wall
        { min: [-82, 0, 70], max: [-78, 15, 130] },   // Right Wall
        { min: [-120, 0, 68], max: [-80, 15, 72] },   // Back Wall
        { min: [-120, 0, 128], max: [-105, 15, 132] }, // Front Left
        { min: [-95, 0, 128], max: [-80, 15, 132] }    // Front Right
    ], []);

    // Export data
    useEffect(() => {
        if (onTreesLoaded) onTreesLoaded(trees);
        if (onWallsLoaded) onWallsLoaded(walls);
    }, [trees, walls, onTreesLoaded, onWallsLoaded]);

    return (
        <group>
            {/* Ground - Infinite-ish */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
                <planeGeometry args={[10000, 10000]} />
                <meshStandardMaterial map={sandTexture} roughness={1} />
            </mesh>

            {/* Trees */}
            {trees.map((tree, i) => (
                <group key={i} position={tree.position} scale={[tree.scale, tree.scale, tree.scale]}>
                    {/* Trunk */}
                    <mesh position={[0, 2, 0]} castShadow>
                        <cylinderGeometry args={[0.2, 0.4, 4, 8]} />
                        <meshStandardMaterial color="#8d6e63" />
                    </mesh>
                    {/* Leaves */}
                    <mesh position={[0, 4, 0]} castShadow>
                        <coneGeometry args={[1.5, 2, 8]} />
                        <meshStandardMaterial color="#2e7d32" />
                    </mesh>
                    <mesh position={[0, 5, 0]} castShadow>
                        <coneGeometry args={[1.2, 2, 8]} />
                        <meshStandardMaterial color="#2e7d32" />
                    </mesh>
                </group>
            ))}

            {/* Millennium Falcon (Simplified) - Level 3 Goal */}
            <group position={[0, 0, -400]} rotation={[0, Math.PI / 4, 0]} scale={[5, 5, 5]}>
                {/* Main Hull */}
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[4, 4, 1, 32]} />
                    <meshStandardMaterial map={falconTexture} metalness={0.6} roughness={0.4} />
                </mesh>
                {/* Cockpit */}
                <mesh position={[2.5, 0, 1]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.8, 0.8, 2, 16]} />
                    <meshStandardMaterial map={falconTexture} metalness={0.6} roughness={0.4} />
                </mesh>
                {/* Mandibles */}
                <mesh position={[0, 0, 3]} castShadow>
                    <boxGeometry args={[2, 1, 4]} />
                    <meshStandardMaterial map={falconTexture} metalness={0.6} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0, -3]} castShadow>
                    <boxGeometry args={[2, 1, 4]} />
                    <meshStandardMaterial map={falconTexture} metalness={0.6} roughness={0.4} />
                </mesh>
            </group>

            {/* Level 1: Ancient Ruins (Replaced by Temple) */}
            <Temple position={[-100, 0, 100]} />

            {/* Level 2: The Oasis (Position: 150, 0, -150) */}
            <group position={[150, 0, -150]}>
                {/* Water */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
                    <circleGeometry args={[20, 32]} />
                    <meshStandardMaterial color="#4fc3f7" roughness={0.1} metalness={0.1} />
                </mesh>
                {/* Palms (Simple) */}
                <mesh position={[15, 5, 0]} castShadow>
                    <cylinderGeometry args={[0.5, 0.8, 10, 8]} />
                    <meshStandardMaterial color="#795548" />
                </mesh>
                <mesh position={[15, 10, 0]} castShadow>
                    <coneGeometry args={[4, 2, 8]} />
                    <meshStandardMaterial color="#43a047" />
                </mesh>
                <mesh position={[-12, 4, 8]} castShadow>
                    <cylinderGeometry args={[0.4, 0.7, 8, 8]} />
                    <meshStandardMaterial color="#795548" />
                </mesh>
                <mesh position={[-12, 8, 8]} castShadow>
                    <coneGeometry args={[3, 2, 8]} />
                    <meshStandardMaterial color="#43a047" />
                </mesh>
            </group>

            {/* Atmosphere */}
            <Sky sunPosition={[100, 20, 100]} turbidity={10} rayleigh={2} mieCoefficient={0.005} mieDirectionalG={0.8} />
            <Cloud opacity={0.6} speed={0.2} width={1000} depth={200} segments={20} position={[0, 100, 0]} color="#fff" />
            <Cloud opacity={0.4} speed={0.1} width={1000} depth={200} segments={20} position={[200, 120, 200]} color="#fff" />
        </group>
    );
}
