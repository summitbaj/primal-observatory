import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function GuideArrow({ playerRef, destination }) {
    const arrowRef = useRef();

    useFrame(() => {
        if (!playerRef.current || !destination || !arrowRef.current) {
            arrowRef.current.visible = false;
            return;
        }

        arrowRef.current.visible = true;
        const playerPos = playerRef.current.position;

        // Position arrow above player
        arrowRef.current.position.copy(playerPos).add(new THREE.Vector3(0, 3, 0));

        // Point at destination
        arrowRef.current.lookAt(destination);
    });

    return (
        <group ref={arrowRef}>
            {/* Arrow Body */}
            <mesh rotation={[0, 0, 0]} position={[0, 0, 2]}>
                <boxGeometry args={[0.1, 0.1, 1]} />
                <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1} transparent opacity={0.6} />
            </mesh>
            {/* Arrow Head */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]}>
                <coneGeometry args={[0.2, 0.5, 8]} />
                <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1} transparent opacity={0.6} />
            </mesh>
        </group>
    );
}
