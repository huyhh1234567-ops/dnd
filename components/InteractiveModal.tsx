
import React, { useState } from 'react';
import { X, Gift, PackageOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { Token } from '../types';

interface InteractiveModalProps {
    token: Token;
    onClose: () => void;
    onClaim: () => void;
}

export const InteractiveModal: React.FC<InteractiveModalProps> = ({ token, onClose, onClaim }) => {
    const hasRewards = token.rewards && token.rewards.length > 0;

    // Multi-page support
    const pages = token.noticePages && token.noticePages.length > 0
        ? token.noticePages
        : token.noticeContent
            ? [token.noticeContent]
            : ["Bạn không thấy gì đặc biệt ở đây."];

    const [currentPage, setCurrentPage] = useState(0);
    const totalPages = pages.length;

    const goToPrevPage = () => {
        if (currentPage > 0) setCurrentPage(currentPage - 1);
    };

    const goToNextPage = () => {
        if (currentPage < totalPages - 1) setCurrentPage(currentPage + 1);
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="relative w-full max-w-lg bg-[#f4e4bc] text-[#3e2723] rounded shadow-2xl overflow-hidden border-4 border-[#583e2e] ring-4 ring-black/40 flex flex-col max-h-[85vh]">

                {/* DECORATIVE CORNERS (CSS) */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#8b5a2b] rounded-tl-lg pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#8b5a2b] rounded-tr-lg pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#8b5a2b] rounded-bl-lg pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#8b5a2b] rounded-br-lg pointer-events-none"></div>

                {/* CLOSE BTN */}
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-[#583e2e] hover:text-red-800 transition-colors z-10"
                >
                    <X size={24} />
                </button>

                {/* CONTENT */}
                <div className="p-8 flex flex-col h-full overflow-hidden" style={{ fontFamily: "'Noto Serif', 'Be Vietnam Pro', serif" }}>
                    <h2 className="text-2xl font-bold text-center uppercase tracking-widest border-b-2 border-[#8b5a2b]/30 pb-4 mb-4 shrink-0">
                        {token.noticeTitle || "Vật Thể Bí Ẩn"}
                    </h2>

                    {/* MESSAGE CONTENT with Vietnamese-friendly font */}
                    <div
                        className="prose prose-p:text-[#3e2723] max-w-none mb-4 text-lg leading-relaxed whitespace-pre-wrap min-h-[120px]"
                        style={{ fontFamily: "'Noto Serif', 'Be Vietnam Pro', serif" }}
                    >
                        {pages[currentPage]}
                    </div>

                    {/* PAGINATION */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-4 py-3 border-t border-b border-[#8b5a2b]/20 mb-4 shrink-0">
                            <button
                                onClick={goToPrevPage}
                                disabled={currentPage === 0}
                                className={`p-2 rounded-full transition-all ${currentPage === 0
                                    ? 'text-[#8b5a2b]/30 cursor-not-allowed'
                                    : 'text-[#583e2e] hover:bg-[#8b5a2b]/20 active:scale-95'
                                    }`}
                            >
                                <ChevronLeft size={24} />
                            </button>

                            <div className="flex items-center gap-2">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i)}
                                        className={`w-3 h-3 rounded-full transition-all ${i === currentPage
                                            ? 'bg-[#583e2e] scale-110'
                                            : 'bg-[#8b5a2b]/40 hover:bg-[#8b5a2b]/60'
                                            }`}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={goToNextPage}
                                disabled={currentPage === totalPages - 1}
                                className={`p-2 rounded-full transition-all ${currentPage === totalPages - 1
                                    ? 'text-[#8b5a2b]/30 cursor-not-allowed'
                                    : 'text-[#583e2e] hover:bg-[#8b5a2b]/20 active:scale-95'
                                    }`}
                            >
                                <ChevronRight size={24} />
                            </button>
                        </div>
                    )}

                    {/* PAGE INDICATOR */}
                    {totalPages > 1 && (
                        <div className="text-center text-sm text-[#8b5a2b] mb-4 italic shrink-0">
                            Trang {currentPage + 1} / {totalPages}
                        </div>
                    )}

                    {/* REWARD SECTION */}
                    {hasRewards && !token.isRewardClaimed ? (
                        <div className="bg-[#e6d5a7] border border-[#8b5a2b]/30 p-4 rounded flex flex-col shadow-inner flex-1 overflow-hidden">
                            <div className="flex items-center gap-2 text-[#583e2e] font-bold uppercase tracking-wide text-sm mb-3 shrink-0">
                                <Gift size={16} /> Phần Thưởng Phát Hiện
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
                                {(token.rewards || []).map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 bg-[#f4e4bc] p-2 rounded border border-[#8b5a2b]/20">
                                        <div className="w-10 h-10 bg-slate-900 border border-[#8b5a2b] rounded flex items-center justify-center overflow-hidden shrink-0">
                                            {item.imageSrc ? (
                                                <img src={item.imageSrc} className="w-full h-full object-contain" />
                                            ) : (
                                                <PackageOpen size={20} className="text-[#e6d5a7]" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-[#3e2723] truncate">{item.name}</div>
                                            <div className="text-xs text-[#583e2e] italic">Số lượng: {item.qty}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={onClaim}
                                className="mt-4 px-6 py-3 w-full bg-[#8b5a2b] hover:bg-[#6b4521] text-[#f4e4bc] font-bold uppercase tracking-widest rounded shadow hover:shadow-lg transition-all active:scale-95 shrink-0"
                            >
                                💰 Lấy Tất Cả
                            </button>
                        </div>
                    ) : hasRewards && token.isRewardClaimed ? (
                        <div className="text-center text-sm italic text-[#8b5a2b] opacity-60 mt-4 border-t border-[#8b5a2b]/20 pt-4">
                            Phần thưởng đã được thu thập.
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};
