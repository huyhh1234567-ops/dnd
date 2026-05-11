import { useEffect, useRef } from 'react';
import { Wall, LightSource, Token } from '../types';

interface LightingLayerProps {
    walls: Wall[];
    lightSources: LightSource[];
    tokens: Token[];
    selectedTokenId?: string | null;
    gridSize: number;
    width: number;
    height: number;
    globalIllumination: number; // 0-1, ambient darkness
}

export function LightingLayer({
    walls,
    lightSources,
    tokens,
    gridSize,
    width,
    height,
    globalIllumination
}: LightingLayerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Apply global darkness
        ctx.fillStyle = `rgba(0, 0, 0, ${globalIllumination})`;
        ctx.fillRect(0, 0, width, height);

        // Draw light sources
        ctx.globalCompositeOperation = 'destination-out'; // Cut out light areas

        lightSources.forEach((light) => {
            const x = light.x * gridSize + gridSize / 2;
            const y = light.y * gridSize + gridSize / 2;
            const radius = (light.radius / 5) * gridSize; // Convert feet to pixels

            // Radial gradient for light falloff
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, `rgba(0, 0, 0, ${light.intensity})`);
            gradient.addColorStop(0.7, `rgba(0, 0, 0, ${light.intensity * 0.5})`);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw token lights (if they have light)
        tokens.forEach((token) => {
            if (token.lightRadius && token.lightRadius > 0) {
                const x = token.x * gridSize + gridSize / 2;
                const y = token.y * gridSize + gridSize / 2;
                const radius = (token.lightRadius / 5) * gridSize;

                const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
                gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
                gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.5)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        ctx.globalCompositeOperation = 'source-over'; // Reset

        // Draw walls
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';

        walls.forEach((wall) => {
            if (wall.type === 'invisible') return; // Don't render invisible walls

            ctx.beginPath();
            ctx.moveTo(wall.x1, wall.y1);
            ctx.lineTo(wall.x2, wall.y2);

            // Different styles for different wall types
            if (wall.type === 'door') {
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 4;
                ctx.setLineDash([10, 5]);
            } else if (wall.type === 'window') {
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
            } else {
                ctx.strokeStyle = '#64748b';
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
            }

            ctx.stroke();
            ctx.setLineDash([]); // Reset
        });

    }, [walls, lightSources, tokens, gridSize, width, height, globalIllumination]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 20 }}
        />
    );
}
