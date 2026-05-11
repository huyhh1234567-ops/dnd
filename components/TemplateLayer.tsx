import { useEffect, useRef } from 'react';
import { Template } from '../types';

interface TemplateLayerProps {
    templates: Template[];
    currentTemplate?: Template | null;
    gridSize: number;
    width: number;
    height: number;
}

export function TemplateLayer({ templates, currentTemplate, gridSize, width, height }: TemplateLayerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw all templates
        [...templates, currentTemplate].filter(Boolean).forEach((template) => {
            if (!template) return;
            drawTemplate(ctx, template, gridSize);
        });
    }, [templates, currentTemplate, gridSize, width, height]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 17 }}
        />
    );
}

function drawTemplate(ctx: CanvasRenderingContext2D, template: Template, gridSize: number) {
    const sizePx = (template.size / 5) * gridSize; // Convert feet to pixels (5ft per grid)
    const centerX = template.x * gridSize + gridSize / 2;
    const centerY = template.y * gridSize + gridSize / 2;

    ctx.save();
    ctx.globalAlpha = template.opacity;
    ctx.fillStyle = template.color;
    ctx.strokeStyle = template.color;
    ctx.lineWidth = 2;

    switch (template.type) {
        case 'sphere':
            drawSphere(ctx, centerX, centerY, sizePx);
            break;
        case 'cone':
            drawCone(ctx, centerX, centerY, sizePx, template.rotation || 0);
            break;
        case 'line':
            drawLine(ctx, centerX, centerY, sizePx, template.rotation || 0, gridSize);
            break;
        case 'cube':
            drawCube(ctx, centerX, centerY, sizePx);
            break;
    }

    ctx.restore();
}

function drawSphere(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
}

function drawCone(ctx: CanvasRenderingContext2D, x: number, y: number, range: number, rotation: number) {
    // Cone: 90 degree angle spreading from origin
    const angle = (90 * Math.PI) / 180; // 90 degrees in radians
    const startAngle = rotation - angle / 2;
    const endAngle = rotation + angle / 2;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, range, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawLine(ctx: CanvasRenderingContext2D, x: number, y: number, length: number, rotation: number, gridSize: number) {
    // Line: width of 5ft (1 grid), length specified
    const width = gridSize;
    const halfWidth = width / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Draw rectangle from center extending forward
    ctx.beginPath();
    ctx.rect(-halfWidth, 0, width, length);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

function drawCube(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    // Cube: square centered on point
    const halfSize = size / 2;

    ctx.beginPath();
    ctx.rect(x - halfSize, y - halfSize, size, size);
    ctx.fill();
    ctx.stroke();
}
