import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { useState, useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import Desert from './Desert';
import BB8 from './BB8';
import Coins from './Coins';
import Minimap from './Minimap';

// Level Definitions
const LEVELS = [
    { id: 1, name: "The Crash Site", target: new THREE.Vector3(-100, 0, 100), hint: "Find the Ancient Ruins" },
    { id: 2, name: "Ancient Ruins", target: new THREE.Vector3(150, 0, -150), hint: "Locate the Hidden Oasis" },
    { id: 3, name: "The Oasis", target: new THREE.Vector3(0, 0, -400), hint: "Reach the Millennium Falcon" },
    { id: 4, name: "Millennium Falcon", target: null, hint: "You Found It!" }
];

import { createCoinTexture } from '../utils/TextureGenerator';

// Big Floating Coin at Destination
function DestinationCoin({ position }) {
    const meshRef = useRef();
    const texture = useMemo(() => createCoinTexture(), []);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 2; // Fast spin
            // Float sine wave (Base height 2.5, amplitude 0.5)
            meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.5 + 2.5;
        }
    });

    return (
        <group position={position}>
            {/* The Coin - Rotated 90deg on X to stand up */}
            <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[4, 4, 0.5, 32]} />
                <meshStandardMaterial map={texture} metalness={0.8} roughness={0.2} color="#ffd700" />
            </mesh>
            {/* Glow Effect */}
            <pointLight color="#ffd700" intensity={2} distance={20} />
        </group>
    );
}

function GameLogic({ playerRef, currentLevel, onLevelComplete, setOverlay }) {
    const isCompletingRef = useRef(false);

    // Reset lock when level changes
    useEffect(() => {
        isCompletingRef.current = false;
        setOverlay(false);
    }, [currentLevel, setOverlay]);

    useFrame(() => {
        if (!playerRef.current || isCompletingRef.current) return;

        const playerPos = playerRef.current.position;

        // Level Progression
        if (currentLevel <= LEVELS.length) {
            const target = LEVELS[currentLevel - 1].target;

            // Check collision with Big Coin (Radius approx 4 + player radius 1 = 5)
            if (target && playerPos.distanceTo(target) < 6) {
                isCompletingRef.current = true; // Lock immediately
                setOverlay(true); // Show "Level Completed"

                setTimeout(() => {
                    onLevelComplete();
                }, 3000);
            }
        }
    });
    return null;
}

export default function GameCanvas({ onScoreUpdate, currentLevel, setCurrentLevel, onLevelComplete, joystickRef }) {
    const [treeData, setTreeData] = useState(null);
    const [wallData, setWallData] = useState(null);
    const bb8Ref = useRef();

    // Coin State
    const [coins, setCoins] = useState(() => {
        const temp = [];
        for (let i = 0; i < 30; i++) {
            temp.push({
                id: i,
                position: new THREE.Vector3(
                    (Math.random() - 0.5) * 800,
                    1.5,
                    (Math.random() - 0.5) * 800
                ),
                active: true
            });
        }
        return temp;
    });

    const handleCoinCollect = (id) => {
        setCoins(prev => prev.map(c => c.id === id ? { ...c, active: false } : c));
        onScoreUpdate(100);
    };

    const handleLevelComplete = () => {
        if (currentLevel < LEVELS.length) {
            setCurrentLevel(l => l + 1);
            onScoreUpdate(1000); // Level bonus
        }
    };

    const currentTarget = currentLevel <= LEVELS.length ? LEVELS[currentLevel - 1].target : null;

    return (
        <>
            <Canvas shadows camera={{ position: [0, 5, 10], fov: 60 }}>
                <ambientLight intensity={0.6} />
                <directionalLight
                    position={[50, 100, 50]}
                    intensity={1.5}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                />

                {/* Sky Color matching Fog */}
                <color attach="background" args={['#f0e6d2']} />
                <fog attach="fog" args={['#f0e6d2', 50, 500]} />

                <Desert onTreesLoaded={setTreeData} onWallsLoaded={setWallData} />
                <BB8 ref={bb8Ref} treeData={treeData} wallData={wallData} joystickRef={joystickRef} />
                <Coins coins={coins} playerRef={bb8Ref} onCollect={handleCoinCollect} />

                {/* Destination Coin */}
                {currentTarget && <DestinationCoin position={currentTarget} />}

                <GameLogic
                    playerRef={bb8Ref}
                    currentLevel={currentLevel}
                    onLevelComplete={handleLevelComplete}
                    setOverlay={onLevelComplete} // Pass the prop from App to control overlay
                />

                <Environment preset="sunset" />
            </Canvas>

            {/* Minimap Overlay */}
            <Minimap
                playerRef={bb8Ref}
                coins={coins}
                destination={currentTarget}
            />
        </>
    );
}
