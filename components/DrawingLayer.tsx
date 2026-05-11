import { useEffect, useRef } from 'react';
import { Drawing } from '../types';

interface DrawingLayerProps {
    drawings: Drawing[];
    currentDrawing?: Drawing | null;
    width: number;
    height: number;
    gridSize: number;
}

export function DrawingLayer({ drawings, currentDrawing, width, height }: DrawingLayerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw each drawing
        drawings.forEach((drawing) => {
            if (!drawing.visible) return;

            ctx.strokeStyle = drawing.color;
            ctx.lineWidth = drawing.strokeWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            switch (drawing.type) {
                case 'freehand':
                    drawFreehand(ctx, drawing);
                    break;
                case 'rectangle':
                    drawRectangle(ctx, drawing);
                    break;
                case 'circle':
                    drawCircle(ctx, drawing);
                    break;
                case 'line':
                    drawLine(ctx, drawing);
                    break;
                case 'polygon':
                    drawPolygon(ctx, drawing);
                    break;
                case 'text':
                    drawText(ctx, drawing);
                    break;
            }
        });

        // Draw current drawing (preview) with semi-transparency
        if (currentDrawing) {
            ctx.globalAlpha = 0.7;
            ctx.strokeStyle = currentDrawing.color;
            ctx.lineWidth = currentDrawing.strokeWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            switch (currentDrawing.type) {
                case 'freehand':
                    drawFreehand(ctx, currentDrawing);
                    break;
                case 'rectangle':
                    drawRectangle(ctx, currentDrawing);
                    break;
                case 'circle':
                    drawCircle(ctx, currentDrawing);
                    break;
                case 'line':
                    drawLine(ctx, currentDrawing);
                    break;
            }

            ctx.globalAlpha = 1.0;
        }
    }, [drawings, currentDrawing, width, height]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 15 }}
        />
    );
}

// === DRAWING FUNCTIONS ===

function drawFreehand(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(drawing.points[0].x, drawing.points[0].y);

    for (let i = 1; i < drawing.points.length; i++) {
        ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
    }

    ctx.stroke();
}

function drawRectangle(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 2) return;

    const [start, end] = drawing.points;
    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(end.x - start.x);
    const h = Math.abs(end.y - start.y);

    // Fill if specified
    if (drawing.fill) {
        ctx.fillStyle = drawing.fill;
        ctx.globalAlpha = drawing.fillOpacity || 0.3;
        ctx.fillRect(x, y, w, h);
        ctx.globalAlpha = 1.0;
    }

    // Stroke
    ctx.strokeRect(x, y, w, h);
}

function drawCircle(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 2) return;

    const [center, edge] = drawing.points;
    const radius = Math.sqrt(
        Math.pow(edge.x - center.x, 2) + Math.pow(edge.y - center.y, 2)
    );

    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);

    // Fill if specified
    if (drawing.fill) {
        ctx.fillStyle = drawing.fill;
        ctx.globalAlpha = drawing.fillOpacity || 0.3;
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }

    ctx.stroke();
}

function drawLine(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 2) return;

    const [start, end] = drawing.points;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
}

function drawPolygon(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 3) return;

    ctx.beginPath();
    ctx.moveTo(drawing.points[0].x, drawing.points[0].y);

    for (let i = 1; i < drawing.points.length; i++) {
        ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
    }

    ctx.closePath();

    // Fill if specified
    if (drawing.fill) {
        ctx.fillStyle = drawing.fill;
        ctx.globalAlpha = drawing.fillOpacity || 0.3;
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }

    ctx.stroke();
}

function drawText(ctx: CanvasRenderingContext2D, drawing: Drawing) {
    if (drawing.points.length < 1 || !drawing.text) return;

    const fontSize = drawing.fontSize || 24;
    ctx.font = `bold ${fontSize}px Inter, sans-serif`;
    ctx.fillStyle = drawing.color;
    ctx.textBaseline = 'top';

    const [pos] = drawing.points;
    ctx.fillText(drawing.text, pos.x, pos.y);
}
