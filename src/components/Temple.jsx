import React from 'react';

export default function Temple({ position }) {
    // Temple Dimensions
    const width = 40;
    const depth = 60;
    const height = 15;
    const wallThickness = 2;

    return (
        <group position={position}>
            {/* Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} receiveShadow>
                <planeGeometry args={[width, depth]} />
                <meshStandardMaterial color="#5d4037" roughness={0.8} />
            </mesh>

            {/* Ceiling */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, 0]} castShadow>
                <planeGeometry args={[width, depth]} />
                <meshStandardMaterial color="#3e2723" roughness={0.9} />
            </mesh>

            {/* Walls */}
            {/* Left Wall */}
            <mesh position={[-width / 2, height / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[wallThickness, height, depth]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.5} />
            </mesh>
            {/* Right Wall */}
            <mesh position={[width / 2, height / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[wallThickness, height, depth]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.5} />
            </mesh>
            {/* Back Wall */}
            <mesh position={[0, height / 2, -depth / 2]} castShadow receiveShadow>
                <boxGeometry args={[width, height, wallThickness]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.5} />
            </mesh>
            {/* Front Wall (Entrance) - Two parts */}
            <mesh position={[-10, height / 2, depth / 2]} castShadow receiveShadow>
                <boxGeometry args={[width / 2 - 5, height, wallThickness]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.5} />
            </mesh>
            <mesh position={[10, height / 2, depth / 2]} castShadow receiveShadow>
                <boxGeometry args={[width / 2 - 5, height, wallThickness]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.5} />
            </mesh>

            {/* Pillars inside */}
            <mesh position={[-10, height / 2, -10]} castShadow>
                <cylinderGeometry args={[1, 1, height, 16]} />
                <meshStandardMaterial color="#d7ccc8" />
            </mesh>
            <mesh position={[10, height / 2, -10]} castShadow>
                <cylinderGeometry args={[1, 1, height, 16]} />
                <meshStandardMaterial color="#d7ccc8" />
            </mesh>
            <mesh position={[-10, height / 2, 10]} castShadow>
                <cylinderGeometry args={[1, 1, height, 16]} />
                <meshStandardMaterial color="#d7ccc8" />
            </mesh>
            <mesh position={[10, height / 2, 10]} castShadow>
                <cylinderGeometry args={[1, 1, height, 16]} />
                <meshStandardMaterial color="#d7ccc8" />
            </mesh>
        </group>
    );
}
