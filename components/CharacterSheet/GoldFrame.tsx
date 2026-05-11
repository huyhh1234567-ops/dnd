import React from 'react';

interface GoldFrameProps {
    children: React.ReactNode;
    className?: string;
}

export const GoldFrame: React.FC<GoldFrameProps> = ({ children, className = '' }) => {
    return (
        <div className={`gold-frame relative ${className}`}>
            {/* SVG Decorative Border */}
            <svg className="absolute inset-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="frameGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f4e5b0" />
                        <stop offset="50%" stopColor="#d4af37" />
                        <stop offset="100%" stopColor="#b8941e" />
                    </linearGradient>
                </defs>

                {/* Border rectangle */}
                <rect
                    x="1"
                    y="1"
                    width="98"
                    height="98"
                    fill="none"
                    stroke="url(#frameGold)"
                    strokeWidth="2"
                    rx="4"
                />
            </svg>

            {/* Corner ornaments */}
            <div className="corner-ornament top-left"></div>
            <div className="corner-ornament top-right"></div>
            <div className="corner-ornament bottom-left"></div>
            <div className="corner-ornament bottom-right"></div>

            {/* Content */}
            <div className="relative z-10 p-4">
                {children}
            </div>
        </div>
    );
};
