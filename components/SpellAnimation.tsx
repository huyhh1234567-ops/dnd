import React, { useEffect, useState, useRef, useMemo } from 'react';

export type SpellAnimationType = 'projectile' | 'explosion' | 'beam' | 'aura' | 'touch' | 'self-buff' | 'cone-blast';

interface SpellAnimationProps {
    type: SpellAnimationType;
    color: string;
    from: { x: number; y: number };  // Caster position (pixels)
    to: { x: number; y: number };    // Target position (pixels)
    gridSize: number;
    onComplete: () => void;
    aoeSize?: number; // For explosion/aura, in feet
}

export const SpellAnimation: React.FC<SpellAnimationProps> = ({
    type, color, from, to, gridSize, onComplete, aoeSize = 0
}) => {
    const [progress, setProgress] = useState(0);
    const [exploding, setExploding] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Calculate canvas bounds with padding
    const bounds = useMemo(() => {
        const padding = 100; // Extra space for effects
        const minX = Math.min(from.x, to.x) - padding;
        const minY = Math.min(from.y, to.y) - padding;
        const maxX = Math.max(from.x, to.x) + padding;
        const maxY = Math.max(from.y, to.y) + padding;
        return {
            minX,
            minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }, [from, to]);

    // Animation duration in ms
    const PROJECTILE_DURATION = 400;
    const EXPLOSION_DURATION = 500;
    const BEAM_DURATION = 300;
    const AURA_DURATION = 600;

    useEffect(() => {
        const startTime = Date.now();
        let animationId: number;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            let duration = PROJECTILE_DURATION;

            switch (type) {
                case 'beam': duration = BEAM_DURATION; break;
                case 'aura': duration = AURA_DURATION; break;
                case 'explosion': duration = EXPLOSION_DURATION; break;
                case 'touch': duration = 200; break;
                case 'self-buff': duration = 800; break;
            }

            const newProgress = Math.min(1, elapsed / duration);
            setProgress(newProgress);

            // For projectile: trigger explosion at end
            if (type === 'projectile' && newProgress >= 1 && !exploding) {
                setExploding(true);
                setTimeout(onComplete, 300);
                return;
            }

            if (newProgress < 1) {
                animationId = requestAnimationFrame(animate);
            } else {
                onComplete();
            }
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId);
    }, [type, onComplete]);

    // Draw on canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Explicitly set canvas size
        canvas.width = bounds.width;
        canvas.height = bounds.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Convert to local canvas coordinates
        const localFrom = { x: from.x - bounds.minX, y: from.y - bounds.minY };
        const localTo = { x: to.x - bounds.minX, y: to.y - bounds.minY };

        const dx = to.x - from.x;
        const dy = to.y - from.y;

        switch (type) {
            case 'projectile': {
                // Flying projectile
                const currentX = localFrom.x + dx * progress;
                const currentY = localFrom.y + dy * progress;

                // Trail
                ctx.beginPath();
                ctx.moveTo(localFrom.x, localFrom.y);
                ctx.lineTo(currentX, currentY);
                ctx.strokeStyle = `${color}80`;
                ctx.lineWidth = 3;
                ctx.stroke();

                // Glow
                const gradient = ctx.createRadialGradient(currentX, currentY, 0, currentX, currentY, 15);
                gradient.addColorStop(0, color);
                gradient.addColorStop(0.5, `${color}80`);
                gradient.addColorStop(1, 'transparent');
                ctx.beginPath();
                ctx.arc(currentX, currentY, 15, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Core
                ctx.beginPath();
                ctx.arc(currentX, currentY, 6, 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.fill();

                // Explosion at end
                if (exploding) {
                    const expProgress = Math.min(1, (progress - 0.8) / 0.2);
                    const expRadius = 30 * expProgress;
                    const expGradient = ctx.createRadialGradient(localTo.x, localTo.y, 0, localTo.x, localTo.y, expRadius);
                    expGradient.addColorStop(0, `${color}FF`);
                    expGradient.addColorStop(0.5, `${color}80`);
                    expGradient.addColorStop(1, 'transparent');
                    ctx.beginPath();
                    ctx.arc(localTo.x, localTo.y, expRadius, 0, Math.PI * 2);
                    ctx.fillStyle = expGradient;
                    ctx.fill();
                }
                break;
            }

            case 'beam': {
                // Beam from CASTER to TARGET (line effect)
                const distance = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx);

                // Beam grows from caster to target
                const currentLength = distance * progress;
                const beamWidth = 8 + 6 * Math.sin(progress * Math.PI);
                const alpha = progress < 0.7 ? 1 : (1 - progress) / 0.3;

                // Draw the beam line from caster toward target
                ctx.save();
                ctx.translate(localFrom.x, localFrom.y);
                ctx.rotate(angle);

                // Main beam body
                const gradient = ctx.createLinearGradient(0, 0, currentLength, 0);
                gradient.addColorStop(0, color);
                gradient.addColorStop(0.5, `${color}CC`);
                gradient.addColorStop(1, `${color}80`);

                ctx.beginPath();
                ctx.moveTo(0, -beamWidth / 2);
                ctx.lineTo(currentLength, -beamWidth / 3);
                ctx.lineTo(currentLength, beamWidth / 3);
                ctx.lineTo(0, beamWidth / 2);
                ctx.closePath();
                ctx.fillStyle = gradient;
                ctx.globalAlpha = alpha;
                ctx.fill();

                // Core line (brighter center)
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(currentLength, 0);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.globalAlpha = alpha * 0.8;
                ctx.stroke();

                ctx.restore();

                // Impact flash at current end point
                if (progress > 0.3) {
                    const endX = localFrom.x + Math.cos(angle) * currentLength;
                    const endY = localFrom.y + Math.sin(angle) * currentLength;
                    const flashSize = 15 * Math.sin((progress - 0.3) * Math.PI / 0.7);

                    ctx.beginPath();
                    ctx.arc(endX, endY, flashSize, 0, Math.PI * 2);
                    const flashGradient = ctx.createRadialGradient(endX, endY, 0, endX, endY, flashSize);
                    flashGradient.addColorStop(0, '#ffffff');
                    flashGradient.addColorStop(0.5, color);
                    flashGradient.addColorStop(1, 'transparent');
                    ctx.fillStyle = flashGradient;
                    ctx.globalAlpha = alpha;
                    ctx.fill();
                }

                ctx.globalAlpha = 1;
                break;
            }

            case 'aura':
            case 'self-buff': {
                // Expanding ring from caster
                const maxRadius = aoeSize > 0 ? (aoeSize / 5) * gridSize : 40;
                const radius = maxRadius * progress;
                const alpha = 1 - progress;

                const gradient = ctx.createRadialGradient(localFrom.x, localFrom.y, radius * 0.3, localFrom.x, localFrom.y, radius);
                gradient.addColorStop(0, 'transparent');
                gradient.addColorStop(0.7, `${color}${Math.floor(alpha * 128).toString(16).padStart(2, '0')}`);
                gradient.addColorStop(1, `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`);

                ctx.beginPath();
                ctx.arc(localFrom.x, localFrom.y, radius, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Inner glow
                ctx.beginPath();
                ctx.arc(localFrom.x, localFrom.y, radius * 0.3, 0, Math.PI * 2);
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.globalAlpha = alpha;
                ctx.stroke();
                ctx.globalAlpha = 1;
                break;
            }

            case 'touch': {
                // Quick flash at target
                const flashSize = 30 * Math.sin(progress * Math.PI);
                const alpha = Math.sin(progress * Math.PI);

                ctx.beginPath();
                ctx.arc(localTo.x, localTo.y, flashSize, 0, Math.PI * 2);
                const gradient = ctx.createRadialGradient(localTo.x, localTo.y, 0, localTo.x, localTo.y, flashSize);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.globalAlpha = alpha;
                ctx.fill();
                ctx.globalAlpha = 1;
                break;
            }

            case 'explosion': {
                // Explosion at target
                const maxRadius = aoeSize > 0 ? (aoeSize / 5) * gridSize : 50;
                const radius = maxRadius * progress;
                const alpha = 1 - progress * 0.7;

                // Outer ring
                ctx.beginPath();
                ctx.arc(localTo.x, localTo.y, radius, 0, Math.PI * 2);
                ctx.strokeStyle = color;
                ctx.lineWidth = 4;
                ctx.globalAlpha = alpha;
                ctx.stroke();

                // Inner fill
                const gradient = ctx.createRadialGradient(localTo.x, localTo.y, 0, localTo.x, localTo.y, radius);
                gradient.addColorStop(0, `${color}${Math.floor(alpha * 200).toString(16).padStart(2, '0')}`);
                gradient.addColorStop(0.5, `${color}${Math.floor(alpha * 100).toString(16).padStart(2, '0')}`);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.fill();
                ctx.globalAlpha = 1;
                break;
            }

            case 'cone-blast': {
                // Cone from caster toward target
                const angle = Math.atan2(dy, dx);
                const coneAngle = Math.PI / 3; // 60 degrees
                const length = aoeSize > 0 ? (aoeSize / 5) * gridSize : 60;
                const currentLength = length * progress;

                ctx.beginPath();
                ctx.moveTo(localFrom.x, localFrom.y);
                ctx.arc(localFrom.x, localFrom.y, currentLength, angle - coneAngle / 2, angle + coneAngle / 2);
                ctx.closePath();

                const gradient = ctx.createRadialGradient(localFrom.x, localFrom.y, 0, localFrom.x, localFrom.y, currentLength);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, `${color}40`);
                ctx.fillStyle = gradient;
                ctx.globalAlpha = 1 - progress * 0.5;
                ctx.fill();
                ctx.globalAlpha = 1;
                break;
            }
        }
    }, [progress, type, color, from, to, gridSize, aoeSize, exploding, bounds]);

    // Debug: verify animation is running
    useEffect(() => {
        console.log('SpellAnimation:', { type, color, from, to, bounds });
    }, [type, color, from, to, bounds]);

    return (
        <canvas
            ref={canvasRef}
            width={bounds.width}
            height={bounds.height}
            className="absolute pointer-events-none"
            style={{
                left: bounds.minX,
                top: bounds.minY,
                zIndex: 50
            }}
        />
    );
};
