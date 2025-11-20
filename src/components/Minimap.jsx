import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Minimap({ playerRef, coins, destination, mapSize = 150, zoom = 5 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let animationFrameId;

        const render = () => {
            animationFrameId = requestAnimationFrame(render);

            if (!playerRef.current) return;

            try {
                const canvas = canvasRef.current;
                if (!canvas) return;
                const ctx = canvas.getContext('2d');

                // Clear canvas
                ctx.clearRect(0, 0, mapSize, mapSize);

                // Background
                ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
                ctx.beginPath();
                ctx.arc(mapSize / 2, mapSize / 2, mapSize / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Player Position (Always center)
                // We access the exposed object now
                const playerPos = playerRef.current.position;
                const playerDir = playerRef.current.direction;

                if (!playerPos) return; // Safety check

                const centerX = mapSize / 2;
                const centerY = mapSize / 2;

                // Draw Coins
                ctx.fillStyle = '#ffd700';
                coins.forEach(coin => {
                    if (!coin.active) return;
                    // Relative position
                    const dx = coin.position.x - playerPos.x;
                    const dz = coin.position.z - playerPos.z; // Z is Y on 2D map

                    // Scale and center
                    const mapX = centerX + dx / zoom;
                    const mapY = centerY + dz / zoom;

                    // Clip to circle
                    const dist = Math.sqrt(Math.pow(mapX - centerX, 2) + Math.pow(mapY - centerY, 2));
                    if (dist < mapSize / 2 - 5) {
                        ctx.beginPath();
                        ctx.arc(mapX, mapY, 3, 0, Math.PI * 2);
                        ctx.fill();
                    }
                });

                // Draw Destination
                if (destination) {
                    const dx = destination.x - playerPos.x;
                    const dz = destination.z - playerPos.z;
                    const mapX = centerX + dx / zoom;
                    const mapY = centerY + dz / zoom;

                    // Draw arrow if out of bounds
                    const dist = Math.sqrt(dx * dx + dz * dz);
                    const mapDist = Math.sqrt(Math.pow(mapX - centerX, 2) + Math.pow(mapY - centerY, 2));

                    ctx.fillStyle = '#00ff00';

                    if (mapDist > mapSize / 2 - 10) {
                        // Draw indicator on edge
                        const angle = Math.atan2(dz, dx);
                        const edgeX = centerX + Math.cos(angle) * (mapSize / 2 - 10);
                        const edgeY = centerY + Math.sin(angle) * (mapSize / 2 - 10);

                        // Draw Arrow pointing to target (Bigger)
                        ctx.save();
                        ctx.translate(edgeX, edgeY);
                        ctx.rotate(angle);
                        ctx.beginPath();
                        ctx.moveTo(0, 0);
                        ctx.lineTo(-12, -6); // Bigger
                        ctx.lineTo(-12, 6);  // Bigger
                        ctx.closePath();
                        ctx.fill();
                        ctx.restore();
                    } else {
                        ctx.beginPath();
                        ctx.rect(mapX - 5, mapY - 5, 10, 10);
                        ctx.fill();
                    }
                }

                // Draw Player Arrow (Center)
                ctx.save();
                ctx.translate(centerX, centerY);

                // Rotate based on player direction
                if (playerDir) {
                    const angle = Math.atan2(playerDir.z, playerDir.x);
                    ctx.rotate(angle);
                }

                ctx.fillStyle = '#ffd700'; // Bright Yellow
                ctx.shadowColor = '#ffd700';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                // Arrow shape pointing Right
                ctx.moveTo(8, 0);  // Slightly bigger
                ctx.lineTo(-6, -5);
                ctx.lineTo(-6, 5);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            } catch (e) {
                console.error("Minimap render error:", e);
            }
        };

        render();

        return () => cancelAnimationFrame(animationFrameId);
    }, [playerRef, coins, destination, mapSize, zoom]);

    return (
        <canvas
            ref={canvasRef}
            width={mapSize}
            height={mapSize}
            style={{
                position: 'absolute',
                top: 80,
                right: 20,
                borderRadius: '50%',
                pointerEvents: 'none',
                zIndex: 100,
                background: 'rgba(0, 0, 0, 0.2)' // Ensure visibility
            }}
        />
    );
}
