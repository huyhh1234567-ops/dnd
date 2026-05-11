

interface MeasurementRulerProps {
    start: { x: number; y: number } | null;
    end: { x: number; y: number } | null;
    gridSize: number;
}

export function MeasurementRuler({ start, end, gridSize }: MeasurementRulerProps) {
    if (!start || !end) return null;

    // Calculate distance in grid units
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distancePixels = Math.sqrt(dx * dx + dy * dy);
    const distanceGrids = distancePixels / gridSize;
    const distanceFeet = Math.round(distanceGrids * 5); // 1 grid = 5 feet in D&D

    // Calculate midpoint for label
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;

    return (
        <svg
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 50 }}
        >
            {/* Ruler Line */}
            <line
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="#fbbf24"
                strokeWidth="3"
                strokeDasharray="5,5"
                opacity="0.9"
            />

            {/* Start Point */}
            <circle
                cx={start.x}
                cy={start.y}
                r="6"
                fill="#fbbf24"
                stroke="#000"
                strokeWidth="2"
            />

            {/* End Point */}
            <circle
                cx={end.x}
                cy={end.y}
                r="6"
                fill="#fbbf24"
                stroke="#000"
                strokeWidth="2"
            />

            {/* Distance Label */}
            <g transform={`translate(${midX}, ${midY})`}>
                <rect
                    x="-40"
                    y="-15"
                    width="80"
                    height="30"
                    fill="#000"
                    fillOpacity="0.8"
                    stroke="#fbbf24"
                    strokeWidth="2"
                    rx="4"
                />
                <text
                    x="0"
                    y="5"
                    fill="#fbbf24"
                    fontSize="14"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                >
                    {distanceFeet} ft
                </text>
            </g>
        </svg>
    );
}
