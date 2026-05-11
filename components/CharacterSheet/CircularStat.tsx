import React from 'react';

interface CircularStatProps {
    label: string;
    value: number;
    modifier: number;
    size?: 'small' | 'medium' | 'large';
}

export const CircularStat: React.FC<CircularStatProps> = ({
    label,
    value,
    modifier,
    size = 'medium'
}) => {
    const sizeMap = {
        small: 'w-16 h-16',
        medium: 'w-20 h-20',
        large: 'w-24 h-24'
    };

    return (
        <div className={`circular-stat ${sizeMap[size]} relative`}>
            {/* SVG Gold Ring */}
            <svg className="absolute inset-0" viewBox="0 0 100 100">
                <defs>
                    <linearGradient id={`goldGradient-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f4e5b0" />
                        <stop offset="50%" stopColor="#d4af37" />
                        <stop offset="100%" stopColor="#b8941e" />
                    </linearGradient>
                </defs>

                {/* Outer gold ring */}
                <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke={`url(#goldGradient-${label})`}
                    strokeWidth="4"
                    filter="drop-shadow(0 0 8px rgba(212,175,55,0.6))"
                />

                {/* Inner shadow ring */}
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="#1a1a2e"
                    stroke="#0f0f1e"
                    strokeWidth="1"
                />

                {/* Inner glow */}
                <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="rgba(212,175,55,0.05)"
                />
            </svg>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-2xl font-bold text-amber-400">
                    {modifier >= 0 ? `+${modifier}` : modifier}
                </div>
                <div className="text-xs text-slate-400 font-semibold">
                    {value}
                </div>
                <div className="text-[9px] text-slate-500 uppercase tracking-wider font-bold mt-0.5">
                    {label}
                </div>
            </div>
        </div>
    );
};
