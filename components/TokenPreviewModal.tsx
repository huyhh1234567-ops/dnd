
import React from 'react';
import { Token } from '../types';

interface TokenPreviewModalProps {
    token: Token;
    imageUrl: string;
    onClose: () => void;
}

export const TokenPreviewModal: React.FC<TokenPreviewModalProps> = ({ token, imageUrl, onClose }) => {
    return (
        <div
            className="fixed inset-0 z-[250] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={onClose}

        >
            <div className="relative max-w-[80vh] max-h-[80vh] p-8">
                {/* Ornate gold frame */}
                <div className="absolute inset-0 border-8 border-double border-amber-600 rounded-lg shadow-[0_0_50px_rgba(217,119,6,0.5)]"
                    style={{
                        backgroundImage: 'linear-gradient(45deg, rgba(217,119,6,0.1) 25%, transparent 25%, transparent 75%, rgba(217,119,6,0.1) 75%, rgba(217,119,6,0.1)), linear-gradient(45deg, rgba(217,119,6,0.1) 25%, transparent 25%, transparent 75%, rgba(217,119,6,0.1) 75%, rgba(217,119,6,0.1))',
                        backgroundSize: '20px 20px',
                        backgroundPosition: '0 0, 10px 10px'
                    }}
                />

                {/* Inner shadow effect */}
                <div className="absolute inset-2 border-4 border-amber-700/30 rounded" />

                {/* Token image */}
                <div className="relative bg-slate-900 rounded p-4">
                    <img
                        src={imageUrl}
                        alt={token.name}
                        className="max-w-full max-h-[70vh] object-contain drop-shadow-2xl"
                        draggable={false}
                    />
                </div>

                {/* Character name plate */}
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-full max-w-md">
                    <div className="bg-gradient-to-r from-amber-900 via-amber-700 to-amber-900 border-4 border-double border-amber-600 rounded-lg px-6 py-3 shadow-2xl">
                        <h2 className="text-2xl font-cinzel font-bold text-center text-white drop-shadow-lg">
                            {token.name}
                        </h2>
                        <p className="text-center text-amber-200 text-sm mt-1">
                            {token.actorType === 'player' ? `${token.race} ${token.class}` :
                                token.actorType === 'monster' ? `${token.creatureType || 'Monster'}` :
                                    'Interactive Object'}
                        </p>
                    </div>
                </div>

                {/* Hint text */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-amber-300 text-sm italic whitespace-nowrap">
                    Nhấn Space hoặc Click để đóng
                </div>
            </div>
        </div>
    );
};
