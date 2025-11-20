import { useFrame, useThree } from '@react-three/fiber';
import { useRef, useState, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { createBB8BodyTexture, createBB8HeadTexture } from '../utils/TextureGenerator';
import { useRollingSound } from '../hooks/useRollingSound';

const SPEED = 15;

const BB8 = forwardRef((props, ref) => {
    const { treeData, wallData } = props;
    const groupRef = useRef();
    const bodyRef = useRef();
    const headRef = useRef();
    const { camera } = useThree();

    // Expose groupRef and direction to parent
    // Expose groupRef and direction to parent
    useImperativeHandle(ref, () => ({
        get position() { return groupRef.current?.position || new THREE.Vector3(); },
        get rotation() { return groupRef.current?.rotation || new THREE.Euler(); }, // This is group rotation, usually 0
        get direction() { return direction.current || new THREE.Vector3(0, 0, -1); }
    }));

    const bodyTexture = useMemo(() => createBB8BodyTexture(), []);
    const headTexture = useMemo(() => createBB8HeadTexture(), []);

    // Input state
    const [keys, setKeys] = useState({ w: false, a: false, s: false, d: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false });

    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) setKeys(k => ({ ...k, [key]: true }));
        };
        const handleKeyUp = (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) setKeys(k => ({ ...k, [key]: false }));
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
    const direction = useRef(new THREE.Vector3(0, 0, -1)); // Facing direction

    const updateRollingSound = useRollingSound();

    useFrame((state, delta) => {
        if (!groupRef.current) return;

        // Movement Logic
        const cameraForward = new THREE.Vector3();
        camera.getWorldDirection(cameraForward);
        cameraForward.y = 0;
        cameraForward.normalize();

        const cameraRight = new THREE.Vector3();
        cameraRight.crossVectors(cameraForward, new THREE.Vector3(0, 1, 0));

        const inputVector = new THREE.Vector3(0, 0, 0);

        // Keyboard Input
        if (keys.w || keys.arrowup) inputVector.add(cameraForward);
        if (keys.s || keys.arrowdown) inputVector.sub(cameraForward);
        if (keys.d || keys.arrowright) inputVector.add(cameraRight);
        if (keys.a || keys.arrowleft) inputVector.sub(cameraRight);

        // Joystick Input (if available)
        if (props.joystickRef && props.joystickRef.current) {
            const joy = props.joystickRef.current;
            if (joy.x !== 0 || joy.y !== 0) {
                // Joystick Y maps to Forward/Backward (along cameraForward)
                // Joystick X maps to Left/Right (along cameraRight)
                // Note: Joystick Up is negative Y, Down is positive Y
                // We want Up to move forward (add cameraForward)
                // So we invert joy.y
                const joyForward = cameraForward.clone().multiplyScalar(-joy.y);
                const joyRight = cameraRight.clone().multiplyScalar(joy.x);

                inputVector.add(joyForward).add(joyRight);
            }
        }

        // Normalize if moving
        if (inputVector.length() > 1) inputVector.normalize();

        // Apply velocity
        const targetVelocity = inputVector.multiplyScalar(SPEED);
        velocity.current.lerp(targetVelocity, delta * 5);

        // Collision Detection
        const nextPos = groupRef.current.position.clone().add(velocity.current.clone().multiplyScalar(delta));
        let collided = false;

        // Tree Collision
        if (treeData) {
            for (const tree of treeData) {
                const treePos = new THREE.Vector3(tree.position[0], 0, tree.position[2]);
                const dist = nextPos.distanceTo(treePos);
                if (dist < 1 + tree.radius * 0.5) {
                    collided = true;
                    const pushDir = nextPos.clone().sub(treePos).normalize();
                    velocity.current.add(pushDir.multiplyScalar(10));
                    break;
                }
            }
        }

        // Wall Collision (AABB)
        if (!collided && wallData) {
            for (const wall of wallData) {
                const playerRadius = 1;
                if (
                    nextPos.x > wall.min[0] - playerRadius && nextPos.x < wall.max[0] + playerRadius &&
                    nextPos.z > wall.min[2] - playerRadius && nextPos.z < wall.max[2] + playerRadius
                ) {
                    collided = true;
                    velocity.current.multiplyScalar(-0.5);
                    break;
                }
            }
        }

        if (!collided) {
            groupRef.current.position.add(velocity.current.clone().multiplyScalar(delta));
        } else {
            groupRef.current.position.add(velocity.current.clone().multiplyScalar(delta));
            velocity.current.multiplyScalar(0.5);
        }

        // Rolling Physics
        const speed = velocity.current.length();
        updateRollingSound(speed);

        if (speed > 0.1) {
            const axis = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), velocity.current).normalize();
            const angle = (speed * delta) / 1;
            bodyRef.current.rotateOnWorldAxis(axis, angle);
            direction.current.lerp(velocity.current.clone().normalize(), delta * 5);
        }

        // Head Animation
        headRef.current.position.y = 1.0 + Math.sin(state.clock.elapsedTime * 15) * 0.02;
        const targetLookAt = groupRef.current.position.clone().add(direction.current);
        headRef.current.lookAt(targetLookAt);
        headRef.current.rotateX(-0.2);

        // Camera Follow
        const cameraOffset = direction.current.clone().multiplyScalar(-10).add(new THREE.Vector3(0, 5, 0));
        const cameraTargetPos = groupRef.current.position.clone().add(cameraOffset);
        camera.position.lerp(cameraTargetPos, delta * 2);
        camera.lookAt(groupRef.current.position);
    });

    return (
        <group ref={groupRef} position={[0, 1, 0]}>
            {/* Body Sphere */}
            <mesh ref={bodyRef} castShadow receiveShadow>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial map={bodyTexture} roughness={0.3} metalness={0.2} />
            </mesh>

            {/* Head Group */}
            <group ref={headRef} position={[0, 1.0, 0]}>
                {/* Main Dome (Hemisphere) */}
                <mesh castShadow receiveShadow position={[0, 0, 0]}>
                    <sphereGeometry args={[0.7, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                    <meshStandardMaterial map={headTexture} roughness={0.3} metalness={0.2} />
                </mesh>

                {/* Bottom Plate (Close the hemisphere) */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                    <circleGeometry args={[0.7, 32]} />
                    <meshStandardMaterial color="#cfd8dc" roughness={0.3} metalness={0.5} />
                </mesh>

                {/* Bottom Ring (Neck detail) */}
                <mesh position={[0, 0.02, 0]}>
                    <cylinderGeometry args={[0.68, 0.65, 0.05, 32]} />
                    <meshStandardMaterial color="#cfd8dc" roughness={0.3} metalness={0.5} />
                </mesh>

                {/* Main Eye (Black Lens) */}
                <mesh position={[0, 0.3, 0.6]} rotation={[0.2, 0, 0]}>
                    <sphereGeometry args={[0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.3]} />
                    <meshStandardMaterial color="#111" roughness={0.1} metalness={0.8} />
                </mesh>
                {/* Eye Rim */}
                <mesh position={[0, 0.3, 0.59]} rotation={[0.2, 0, 0]}>
                    <torusGeometry args={[0.16, 0.02, 16, 32]} />
                    <meshStandardMaterial color="#cfd8dc" />
                </mesh>

                {/* Holographic Projector (Smaller eye) */}
                <mesh position={[0.35, 0.15, 0.5]} rotation={[0.1, 0.4, 0]}>
                    <cylinderGeometry args={[0.07, 0.07, 0.1, 16]} />
                    <meshStandardMaterial color="#111" />
                </mesh>

                {/* Antennas */}
                <mesh position={[0, 0.7, 0]} castShadow>
                    <cylinderGeometry args={[0.01, 0.01, 0.4, 8]} />
                    <meshStandardMaterial color="#cfd8dc" />
                </mesh>
                <mesh position={[0.1, 0.65, -0.1]} castShadow>
                    <cylinderGeometry args={[0.01, 0.01, 0.25, 8]} />
                    <meshStandardMaterial color="#cfd8dc" />
                </mesh>
            </group>
        </group>
    );
});

export default BB8;
