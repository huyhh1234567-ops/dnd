import { useEffect, useCallback } from 'react';

export interface ShortcutHandlers {
    onEscape?: () => void;        // ESC - Cancel current action
    onMove?: () => void;          // M - Enter movement mode
    onAttack?: () => void;        // A - Open action menu / attack
    onRoll?: () => void;          // R - Roll dice
    onEndTurn?: () => void;       // Space - End turn / next turn
    onDelete?: () => void;        // Delete - Delete selected token
    onUndo?: () => void;          // Ctrl+Z - Undo
}

export const useKeyboardShortcuts = (handlers: ShortcutHandlers) => {
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        // Don't trigger shortcuts when typing in inputs
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
            return;
        }

        switch (e.key.toLowerCase()) {
            case 'escape':
                e.preventDefault();
                handlers.onEscape?.();
                break;

            case 'm':
                if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    handlers.onMove?.();
                }
                break;

            case 'a':
                if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    handlers.onAttack?.();
                }
                break;

            case 'r':
                if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    handlers.onRoll?.();
                }
                break;

            case ' ': // Space
                e.preventDefault();
                handlers.onEndTurn?.();
                break;

            case 'delete':
            case 'backspace':
                if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    handlers.onDelete?.();
                }
                break;

            case 'z':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    handlers.onUndo?.();
                }
                break;
        }
    }, [handlers]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
};

// Shortcut hints for UI display
export const SHORTCUT_HINTS = {
    escape: 'ESC',
    move: 'M',
    attack: 'A',
    roll: 'R',
    endTurn: 'Space',
    delete: 'Del',
    undo: 'Ctrl+Z'
};
