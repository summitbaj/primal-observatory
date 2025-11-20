import { useState, useEffect, useRef } from 'react';

export default function TouchControls({ onMove }) {
    const joystickRef = useRef(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [active, setActive] = useState(false);
    const originRef = useRef({ x: 0, y: 0 });
    const pointerIdRef = useRef(null);

    const maxRadius = 50; // Max joystick distance

    const handlePointerDown = (e) => {
        e.preventDefault(); // Prevent scrolling
        if (pointerIdRef.current !== null) return;

        pointerIdRef.current = e.pointerId;
        setActive(true);

        // Set origin to touch point
        const rect = e.target.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        originRef.current = { x: centerX, y: centerY };

        // Initial move (usually 0, but good to be safe)
        updatePosition(e.clientX, e.clientY);
    };

    const handlePointerMove = (e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.preventDefault();
        updatePosition(e.clientX, e.clientY);
    };

    const handlePointerUp = (e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.preventDefault();
        resetJoystick();
    };

    const updatePosition = (clientX, clientY) => {
        const dx = clientX - originRef.current.x;
        const dy = clientY - originRef.current.y;

        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        const cappedDistance = Math.min(distance, maxRadius);

        const x = Math.cos(angle) * cappedDistance;
        const y = Math.sin(angle) * cappedDistance;

        setPosition({ x, y });

        // Normalize output (-1 to 1)
        // Invert Y because screen Y is down, but 3D forward is negative Z
        // Actually, let's just pass raw normalized X/Y and let BB8 handle it
        // BB8 expects: forward = negative Z (ArrowUp), backward = positive Z
        // Screen Y: Up is negative, Down is positive.
        // So Screen Y maps directly to Z.

        onMove({
            x: x / maxRadius,
            y: y / maxRadius
        });
    };

    const resetJoystick = () => {
        setActive(false);
        setPosition({ x: 0, y: 0 });
        pointerIdRef.current = null;
        onMove({ x: 0, y: 0 });
    };

    return (
        <div className="touch-controls-zone"
            style={{
                position: 'absolute',
                bottom: '40px',
                left: '40px',
                width: '150px',
                height: '150px',
                zIndex: 50,
                touchAction: 'none' // Critical for preventing scroll
            }}
        >
            {/* Visual Joystick Base */}
            <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '2px solid rgba(0, 229, 255, 0.5)',
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    boxShadow: '0 0 15px rgba(0, 229, 255, 0.2)'
                }}
            >
                {/* Joystick Knob */}
                <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: active ? '#00e5ff' : 'rgba(0, 229, 255, 0.5)',
                    transform: `translate(${position.x}px, ${position.y}px)`,
                    transition: active ? 'none' : 'transform 0.2s ease-out',
                    boxShadow: '0 0 10px #00e5ff',
                    pointerEvents: 'none' // Let events pass to base
                }} />
            </div>

            {/* Label */}
            <div style={{
                position: 'absolute',
                bottom: '-30px',
                width: '100%',
                textAlign: 'center',
                color: '#00e5ff',
                fontFamily: "'Orbitron', sans-serif",
                fontSize: '0.8rem',
                opacity: 0.7,
                pointerEvents: 'none'
            }}>
                MOVE
            </div>
        </div>
    );
}
