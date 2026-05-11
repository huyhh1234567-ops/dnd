import React, { useEffect, useRef, useState } from 'react';
import { VFXEffect } from '../hooks/useVFX';

interface VFXLayerProps {
    effects: VFXEffect[];
    gridSize: number;
    onEffectComplete: (effectId: string) => void;
}

/**
 * VFX Layer - Renders transparent video effects on the map
 * This layer sits on top of all other map elements
 */
export const VFXLayer: React.FC<VFXLayerProps> = ({
    effects,
    gridSize,
    onEffectComplete
}) => {
    return (
        <>
            {effects.map(effect => (
                <VFXVideo
                    key={effect.id}
                    effect={effect}
                    gridSize={gridSize}
                    onComplete={() => onEffectComplete(effect.id)}
                />
            ))}
        </>
    );
};

interface VFXVideoProps {
    effect: VFXEffect;
    gridSize: number;
    onComplete: () => void;
}

const VFXVideo: React.FC<VFXVideoProps> = ({ effect, gridSize, onComplete }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [, setIsPlaying] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleCanPlay = () => {
            setIsPlaying(true);
            video.play().catch(err => {
                console.warn('[VFX] Play error:', err.message);
            });
        };

        video.addEventListener('canplay', handleCanPlay);
        video.load();

        return () => {
            video.removeEventListener('canplay', handleCanPlay);
            video.pause();
        };
    }, [effect.videoUrl]);

    const handleEnded = () => {
        onComplete();
    };

    const handleError = () => {
        console.error('[VFX] Video error');
        onComplete();
    };

    // Calculate position and size
    const scale = effect.scale ?? 1;
    const sizePx = gridSize * scale;
    const x = effect.x * gridSize - (sizePx - gridSize) / 2;
    const y = effect.y * gridSize - (sizePx - gridSize) / 2;

    return (
        <div
            style={{
                position: 'absolute',
                left: `${x}px`,
                top: `${y}px`,
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                zIndex: 9999,
                pointerEvents: 'none',
            }}
        >
            <video
                ref={videoRef}
                src={effect.videoUrl}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block',
                }}
                muted
                playsInline
                autoPlay
                onEnded={handleEnded}
                onError={handleError}
            />
        </div>
    );
};
