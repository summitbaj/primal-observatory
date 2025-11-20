
import { useFrame, useThree } from '@react-three/fiber';
import { useRef, useState, useEffect, useMemo } from 'react';
import { Trail } from '@react-three/drei';
import * as THREE from 'three';
import { createLegoFaceTexture, createSupermanLogoTexture, createLegoTorsoTexture } from '../utils/TextureGenerator';
import { generateCityData } from '../utils/CityData';

const SPEED = 50;
const BOOST_SPEED = 150;
const ROTATION_SPEED = 2;

export default function Player() {
    const playerRef = useRef();
    const bodyGroupRef = useRef(); // For rotating the body independently of the container
    const { camera } = useThree();

    const faceTexture = useMemo(() => createLegoFaceTexture(), []);
    const logoTexture = useMemo(() => createSupermanLogoTexture(), []);
    const torsoTexture = useMemo(() => createLegoTorsoTexture(), []);

    // Load city data for collision
    const buildings = useMemo(() => generateCityData(), []);

    // Input state
    const [keys, setKeys] = useState({
        w: false, a: false, s: false, d: false,
        space: false, shift: false, control: false
    });

    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();
            if (key === ' ') setKeys(k => ({ ...k, space: true }));
            if (key === 'shift') setKeys(k => ({ ...k, shift: true }));
            if (key === 'control' || key === 'c') setKeys(k => ({ ...k, control: true }));
            if (['w', 'a', 's', 'd'].includes(key)) setKeys(k => ({ ...k, [key]: true }));
        };

        const handleKeyUp = (e) => {
            const key = e.key.toLowerCase();
            if (key === ' ') setKeys(k => ({ ...k, space: false }));
            if (key === 'shift') setKeys(k => ({ ...k, shift: false }));
            if (key === 'control' || key === 'c') setKeys(k => ({ ...k, control: false }));
            if (['w', 'a', 's', 'd'].includes(key)) setKeys(k => ({ ...k, [key]: false }));
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Physics state
    const velocity = useRef(new THREE.Vector3());

    useFrame((state, delta) => {
        if (!playerRef.current) return;

        const currentSpeed = keys.shift ? BOOST_SPEED : SPEED;

        // Rotation (A/D for yaw)
        if (keys.a) playerRef.current.rotation.y += ROTATION_SPEED * delta;
        if (keys.d) playerRef.current.rotation.y -= ROTATION_SPEED * delta;

        // Get forward vector based on rotation
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(playerRef.current.rotation);
        const up = new THREE.Vector3(0, 1, 0);

        // Movement
        const moveDir = new THREE.Vector3();
        let isMoving = false;
        if (keys.w) { moveDir.add(forward); isMoving = true; }
        if (keys.s) { moveDir.sub(forward); isMoving = true; }
        if (keys.space) { moveDir.add(up); isMoving = true; }
        if (keys.control) { moveDir.sub(up); isMoving = true; }

        moveDir.normalize();

        // Apply velocity
        const targetVelocity = moveDir.multiplyScalar(currentSpeed);
        velocity.current.lerp(targetVelocity, delta * 5);

        // Calculate next position
        const nextPosition = playerRef.current.position.clone().add(velocity.current.clone().multiplyScalar(delta));

        // Collision Detection
        let collided = false;
        // Simple bounding box check against all buildings (optimization: spatial partition would be better for huge counts)
        // For 2000 buildings, simple loop might be okay for now, but let's optimize slightly by checking distance first
        for (const building of buildings) {
            // Quick distance check (radius 50)
            const dx = nextPosition.x - building.position[0];
            const dz = nextPosition.z - building.position[2];
            if (Math.abs(dx) > 50 || Math.abs(dz) > 50) continue;

            // AABB Check
            if (
                nextPosition.x > building.bounds.minX - 1 &&
                nextPosition.x < building.bounds.maxX + 1 &&
                nextPosition.z > building.bounds.minZ - 1 &&
                nextPosition.z < building.bounds.maxZ + 1 &&
                nextPosition.y < building.bounds.height // Only collide if below roof
            ) {
                collided = true;
                break;
            }
        }

        if (!collided) {
            playerRef.current.position.copy(nextPosition);
        } else {
            // Stop velocity on collision
            velocity.current.set(0, 0, 0);
        }

        // Flying Pose Animation
        // Rotate body horizontal when moving forward
        const targetRotationX = (keys.w || keys.shift) ? Math.PI / 2 : 0;
        if (bodyGroupRef.current) {
            // Smoothly interpolate rotation
            bodyGroupRef.current.rotation.x = THREE.MathUtils.lerp(bodyGroupRef.current.rotation.x, targetRotationX, delta * 5);
        }

        // Idle Animation (Bobbing) - only if not moving fast
        if (!isMoving) {
            playerRef.current.position.y += Math.sin(state.clock.elapsedTime * 2) * 0.02;
        }

        // Camera Follow
        const cameraOffset = new THREE.Vector3(0, 5, 15).applyEuler(playerRef.current.rotation);
        const cameraTargetPos = playerRef.current.position.clone().add(cameraOffset);

        camera.position.lerp(cameraTargetPos, delta * 5);
        camera.lookAt(playerRef.current.position);
    });

    return (
        <group ref={playerRef} position={[0, 50, 0]}>
            <group ref={bodyGroupRef}>
                <Trail width={2} length={10} color={new THREE.Color(1, 1, 1)} attenuation={(t) => t * t}>
                    {/* Torso (Trapezoid-ish block) */}
                    <mesh position={[0, 0, 0]} castShadow>
                        <boxGeometry args={[0.8, 0.9, 0.4]} />
                        <meshStandardMaterial map={torsoTexture} />
                    </mesh>
                </Trail>

                {/* Logo Decal (Plane slightly in front of torso) */}
                <mesh position={[0, 0.1, 0.21]}>
                    <planeGeometry args={[0.5, 0.4]} />
                    <meshStandardMaterial map={logoTexture} transparent />
                </mesh>

                {/* Head (Cylinder) */}
                <mesh position={[0, 0.75, 0]} castShadow>
                    <cylinderGeometry args={[0.25, 0.25, 0.4, 32]} />
                    <meshStandardMaterial color="#FFD700" />
                </mesh>
                {/* Face Decal */}
                <mesh position={[0, 0.75, 0.14]} rotation={[0, 0, 0]}>
                    <cylinderGeometry args={[0.26, 0.26, 0.3, 32, 1, true, -0.8, 1.6]} />
                    <meshStandardMaterial map={faceTexture} transparent side={THREE.DoubleSide} />
                </mesh>

                {/* Hair (Black Hair Piece) */}
                <group position={[0, 1.0, 0]}>
                    {/* Main Hair Block */}
                    <mesh castShadow>
                        <cylinderGeometry args={[0.28, 0.28, 0.2, 32]} />
                        <meshStandardMaterial color="#111" roughness={0.3} />
                    </mesh>
                    {/* Top Dome */}
                    <mesh position={[0, 0.1, 0]} castShadow>
                        <sphereGeometry args={[0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color="#111" roughness={0.3} />
                    </mesh>
                    {/* Sideburns/Back */}
                    <mesh position={[0, -0.15, 0.1]} rotation={[0.2, 0, 0]} castShadow>
                        <cylinderGeometry args={[0.29, 0.3, 0.2, 32, 1, true, 0, Math.PI]} />
                        <meshStandardMaterial color="#111" side={THREE.DoubleSide} roughness={0.3} />
                    </mesh>
                </group>

                {/* Hips (Blue) */}
                <mesh position={[0, -0.55, 0]} castShadow>
                    <boxGeometry args={[0.8, 0.2, 0.4]} />
                    <meshStandardMaterial color="#0047AB" />
                </mesh>

                {/* Legs (Red Boots Dual Molded look) */}
                {/* Left Leg */}
                <group position={[-0.2, -1.1, 0]}>
                    {/* Upper Leg (Blue) */}
                    <mesh position={[0, 0.25, 0]} castShadow>
                        <boxGeometry args={[0.35, 0.4, 0.4]} />
                        <meshStandardMaterial color="#0047AB" />
                    </mesh>
                    {/* Boot (Red) */}
                    <mesh position={[0, -0.2, 0]} castShadow>
                        <boxGeometry args={[0.35, 0.5, 0.4]} />
                        <meshStandardMaterial color="#cc0000" />
                    </mesh>
                </group>
                {/* Right Leg */}
                <group position={[0.2, -1.1, 0]}>
                    {/* Upper Leg (Blue) */}
                    <mesh position={[0, 0.25, 0]} castShadow>
                        <boxGeometry args={[0.35, 0.4, 0.4]} />
                        <meshStandardMaterial color="#0047AB" />
                    </mesh>
                    {/* Boot (Red) */}
                    <mesh position={[0, -0.2, 0]} castShadow>
                        <boxGeometry args={[0.35, 0.5, 0.4]} />
                        <meshStandardMaterial color="#cc0000" />
                    </mesh>
                </group>

                {/* Arms - Fixed Shoulder Attachment */}
                {/* Left Arm */}
                <group position={[-0.4, 0.35, 0]} rotation={[0, 0, 0.2]}>
                    {/* Shoulder/Arm connection */}
                    <mesh position={[-0.1, -0.3, 0]} rotation={[0, 0, 0]} castShadow>
                        {/* Tapered cylinder for arm */}
                        <cylinderGeometry args={[0.12, 0.15, 0.7, 16]} />
                        <meshStandardMaterial color="#0047AB" />
                    </mesh>
                    {/* Hand */}
                    <mesh position={[-0.1, -0.7, 0]} rotation={[0, 0, 1.5]}>
                        <torusGeometry args={[0.1, 0.05, 8, 16, 4]} />
                        <meshStandardMaterial color="#FFD700" />
                    </mesh>
                </group>

                {/* Right Arm */}
                <group position={[0.4, 0.35, 0]} rotation={[0, 0, -0.2]}>
                    {/* Shoulder/Arm connection */}
                    <mesh position={[0.1, -0.3, 0]} rotation={[0, 0, 0]} castShadow>
                        {/* Tapered cylinder for arm */}
                        <cylinderGeometry args={[0.12, 0.15, 0.7, 16]} />
                        <meshStandardMaterial color="#0047AB" />
                    </mesh>
                    {/* Hand */}
                    <mesh position={[0.1, -0.7, 0]} rotation={[0, 0, -1.5]}>
                        <torusGeometry args={[0.1, 0.05, 8, 16, 4]} />
                        <meshStandardMaterial color="#FFD700" />
                    </mesh>
                </group>

                {/* Cape (Red) */}
                <mesh position={[0, -0.2, -0.25]} rotation={[0.2, 0, 0]}>
                    <boxGeometry args={[0.8, 1.4, 0.05]} />
                    <meshStandardMaterial color="#cc0000" side={THREE.DoubleSide} />
                </mesh>
            </group>
        </group>
    );
}

