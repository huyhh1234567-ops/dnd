import { useEffect, useState } from 'react';
import { Clock, Play, Pause, RotateCcw } from 'lucide-react';

interface TurnTimerProps {
    isActive: boolean;
    onTimeout?: () => void;
    defaultDuration?: number; // seconds
}

export function TurnTimer({ isActive, onTimeout, defaultDuration = 60 }: TurnTimerProps) {
    const [seconds, setSeconds] = useState(defaultDuration);
    const [isPaused, setIsPaused] = useState(false);

    // Reset when turn changes
    useEffect(() => {
        if (isActive) {
            setSeconds(defaultDuration);
            setIsPaused(false);
        }
    }, [isActive, defaultDuration]);

    // Timer countdown
    useEffect(() => {
        if (!isActive || isPaused) return;

        const interval = setInterval(() => {
            setSeconds((prev) => {
                if (prev <= 1) {
                    onTimeout?.();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isActive, isPaused, onTimeout]);

    if (!isActive) return null;

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const isLow = seconds <= 10;

    return (
        <div className={`flex items-center gap-2 px-3 py-2 rounded border-2 transition-all ${isLow
            ? 'bg-red-900/50 border-red-500 animate-pulse'
            : 'bg-slate-800 border-slate-600'
            }`}>
            <Clock size={16} className={isLow ? 'text-red-400' : 'text-amber-500'} />
            <div className={`font-mono font-bold text-lg ${isLow ? 'text-red-400' : 'text-white'}`}>
                {minutes}:{secs.toString().padStart(2, '0')}
            </div>

            <button
                onClick={() => setIsPaused(!isPaused)}
                className="ml-2 p-1 hover:bg-slate-700 rounded transition-colors"
                title={isPaused ? 'Resume' : 'Pause'}
            >
                {isPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>

            <button
                onClick={() => setSeconds(defaultDuration)}
                className="p-1 hover:bg-slate-700 rounded transition-colors"
                title="Reset Timer"
            >
                <RotateCcw size={14} />
            </button>
        </div>
    );
}
