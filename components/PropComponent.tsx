
import React from 'react';
import { Token, GridType } from '../types';
import { Search, Package, FileText, Scroll, Star, DoorOpen } from 'lucide-react';

interface PropComponentProps {
  token: Token;
  imageUrl: string;
  gridSize: number;
  gridType: GridType;
  onInteract: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

// Icon mapping for interactive markers
const getInteractiveIcon = (iconType?: string, size: number = 24) => {
  const iconClass = "drop-shadow-lg";
  switch (iconType) {
    case 'magnifier':
      return <Search size={size} className={`text-amber-300 ${iconClass}`} />;
    case 'chest':
      return <Package size={size} className={`text-amber-400 ${iconClass}`} />;
    case 'sign':
      return <FileText size={size} className={`text-amber-200 ${iconClass}`} />;
    case 'scroll':
      return <Scroll size={size} className={`text-amber-100 ${iconClass}`} />;
    case 'portal':
      return <DoorOpen size={size} className={`text-blue-300 ${iconClass}`} />;
    default:
      return <Star size={size} className={`text-amber-300 ${iconClass}`} />;
  }
};

export const PropComponent: React.FC<PropComponentProps> = React.memo(({
  token,
  imageUrl,
  gridSize,
  gridType,
  onInteract
}) => {
  // Use markerOpacity if defined, otherwise full opacity
  const opacity = token.markerOpacity !== undefined ? token.markerOpacity : 1;
  const hasCustomImage = imageUrl && !imageUrl.includes('undefined');
  const iconSize = Math.max(20, gridSize * token.size * 0.5);

  // Show icon if interactiveIcon is set (including 'default')
  const useIconDisplay = !!token.interactiveIcon;

  // Calculate position based on grid type
  let left: number;
  let top: number;
  const propSizePx = token.size * gridSize;

  if (gridType === 'hex') {
    const hexSize = gridSize / 2;
    const hexWidth = hexSize * 2;
    const hexHeight = Math.sqrt(3) * hexSize;

    // Hexagon center position
    const centerX = token.x * hexWidth * 0.75;
    const centerY = token.y * hexHeight + (Math.abs(token.x) % 2 === 1 ? hexHeight / 2 : 0);

    // Offset to center the prop on the hexagon
    left = centerX - propSizePx / 2;
    top = centerY - propSizePx / 2;
  } else {
    left = token.x * gridSize;
    top = token.y * gridSize;
  }

  return (
    <div
      id={`entity-${token.id}`}
      className="absolute cursor-pointer hover:scale-105 transition-all group"
      style={{
        left,
        top,
        width: token.size * gridSize,
        height: token.size * gridSize,
        zIndex: 5,
        opacity: opacity,
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        // Double click can still trigger interaction as fallback
        onInteract();
      }}
      onClick={(e) => {
        // Left click: just stop propagation, let Stage handle selection/movement
        e.stopPropagation();
      }}
      onContextMenu={(e) => {
        // Right click: open interaction modal
        e.preventDefault();
        e.stopPropagation();
        onInteract();
      }}
    >
      <div className="w-full h-full relative">
        {/* Show ICON if icon type selected (not default), otherwise show image */}
        {useIconDisplay ? (
          /* Icon-based marker (magnifying glass, chest, etc.) */
          <div
            className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-600/40 to-amber-900/60 rounded-full border-2 border-amber-400/50 shadow-lg backdrop-blur-sm animate-pulse hover:animate-none"
            style={{ animationDuration: '2s' }}
          >
            {getInteractiveIcon(token.interactiveIcon, iconSize)}
          </div>
        ) : hasCustomImage ? (
          <img
            src={imageUrl}
            alt={token.name}
            className="w-full h-full object-contain pointer-events-none select-none drop-shadow-md"
            draggable={false}
          />
        ) : (
          /* Fallback: default star icon */
          <div
            className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-600/40 to-amber-900/60 rounded-full border-2 border-amber-400/50 shadow-lg backdrop-blur-sm animate-pulse hover:animate-none"
            style={{ animationDuration: '2s' }}
          >
            {getInteractiveIcon('default', iconSize)}
          </div>
        )}

        {/* Hover Label */}
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-black/80 text-amber-200 text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity font-medium border border-amber-700/50 shadow-lg"
          style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}
        >
          {token.name || "Điểm Tương Tác"}
        </div>

        {/* Reward Indicator (if unlooted) */}
        {token.rewards && token.rewards.length > 0 && !token.isRewardClaimed && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full animate-bounce border-2 border-white shadow-lg flex items-center justify-center" title="Có Phần Thưởng">
            <span className="text-[8px]">✨</span>
          </div>
        )}

        {/* Interaction Hint (shown on hover for markers) */}
        {token.interactiveIcon && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-600/90 text-white text-[9px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity shadow-lg">
            Click để xem
          </div>
        )}
      </div>
    </div>
  );
}, (prev, next) => {
  return prev.token === next.token &&
         prev.imageUrl === next.imageUrl &&
         prev.gridSize === next.gridSize &&
         prev.gridType === next.gridType;
});
