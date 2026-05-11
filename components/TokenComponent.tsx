import React from 'react';
import { Token, GridType } from '../types';
import { Shield, Heart, Skull } from 'lucide-react';

interface TokenComponentProps {
  token: Token;
  imageUrl: string;
  gridSize: number;
  gridType: GridType;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (t: Token) => void;
  onPreview?: (tokenId: string | null) => void; // Token preview on hold
}

export const TokenComponent: React.FC<TokenComponentProps> = React.memo(({
  token,
  imageUrl,
  gridSize,
  gridType,
  isSelected,
  onPreview,
}) => {
  // Use new structure hp.current / hp.max
  const hpPercent = Math.max(0, Math.min(100, (token.hp.current / token.hp.max) * 100));

  // Calculate position based on grid type
  let left: number;
  let top: number;
  const tokenSizePx = token.size * gridSize;

  if (gridType === 'hex') {
    const hexSize = gridSize / 2;
    const hexWidth = hexSize * 2;
    const hexHeight = Math.sqrt(3) * hexSize;

    // Hexagon center position
    const centerX = token.x * hexWidth * 0.75;
    const centerY = token.y * hexHeight + (Math.abs(token.x) % 2 === 1 ? hexHeight / 2 : 0);

    // Offset to center the token on the hexagon
    left = centerX - tokenSizePx / 2;
    top = centerY - tokenSizePx / 2;
  } else {
    left = token.x * gridSize;
    top = token.y * gridSize;
  }

  return (
    <div
      id={`entity-${token.id}`}
      className={`absolute transition-all duration-75 group`}
      style={{
        left,
        top,
        width: token.size * gridSize,
        height: token.size * gridSize,
      }}
    >
      {/* Selection Ring */}
      <div
        className={`w-full h-full rounded-full border-2 overflow-visible relative box-border ${isSelected ? 'border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)] bg-amber-400/10' : 'border-transparent hover:border-white/50'
          }`}
      >
        {/* Token Image */}
        <div className="w-full h-full rounded-full overflow-hidden shadow-lg">
          <img
            src={imageUrl}
            alt={token.name}
            className="w-full h-full object-contain pointer-events-none"
          />
        </div>

        {/* Status Overlay: Dead */}
        {token.hp.current <= 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full pointer-events-none">
            <Skull className="text-red-500 w-2/3 h-2/3" />
          </div>
        )}

        {/* Health Bar (Floating below) */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[120%] h-1.5 bg-slate-900 rounded-full border border-black pointer-events-none overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${hpPercent < 30 ? 'bg-red-500' : hpPercent < 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
            style={{ width: `${hpPercent}%` }}
          />
        </div>

        {/* Token Name Label - Moved lower to avoid health bar overlap */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none">
          <div
            className="font-bold px-2 py-0.5 rounded bg-slate-900/90 text-white border border-slate-700 shadow-lg text-center"
            style={{
              textShadow: '0 1px 2px rgba(0,0,0,0.8)',
              fontSize: `${Math.max(8, Math.min(16, gridSize * 0.22))}px`
            }}
          >
            <div>{token.name}</div>
            {/* Show class and race for player characters */}
            {token.actorType === 'player' && (token.class || token.race) && (
              <div
                className="text-slate-400 italic"
                style={{
                  fontSize: `${Math.max(7, Math.min(12, gridSize * 0.16))}px`
                }}
              >
                ({[token.race, token.class].filter(Boolean).join(' - ')})
              </div>
            )}
          </div>
        </div>

        {/* Mini Stats (Visible on Select) */}
        {(isSelected) && (
          <div
            className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white px-2 py-0.5 rounded flex items-center gap-2 border border-slate-700 whitespace-nowrap z-50 pointer-events-none shadow-xl"
            style={{ fontSize: `${Math.max(8, Math.min(12, gridSize * 0.18))}px` }}
          >
            <span className="flex items-center gap-1 text-red-400 font-bold"><Heart size={8} fill="currentColor" /> {token.hp.current}</span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-blue-400 font-bold"><Shield size={8} fill="currentColor" /> {token.armorClass}</span>
          </div>
        )}
      </div>
    </div>
  );
}, (prev, next) => {
  return prev.token === next.token &&
         prev.imageUrl === next.imageUrl &&
         prev.gridSize === next.gridSize &&
         prev.gridType === next.gridType &&
         prev.isSelected === next.isSelected;
});
