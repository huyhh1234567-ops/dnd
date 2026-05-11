import { useState } from 'react';
import { createPortal } from 'react-dom';
import { JournalEntry } from '../types';
import { X, Save } from 'lucide-react';

interface JournalEditorModalProps {
    entry: JournalEntry | null;
    onClose: () => void;
    onSave: (entry: JournalEntry) => void;
}

export function JournalEditorModal({ entry, onClose, onSave }: JournalEditorModalProps) {
    const [title, setTitle] = useState(entry?.title || '');
    const [content, setContent] = useState(entry?.content || '');

    if (!entry) return null;

    const handleSave = () => {
        onSave({
            ...entry,
            title,
            content,
            updatedAt: Date.now()
        });
        onClose();
    };

    const modalContent = (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
            onClick={onClose}
        >
            <div className="bg-slate-900 border border-slate-600 rounded-lg w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-700">
                    <h2 className="text-lg font-bold text-white">Edit Journal Entry</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Title
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
                            placeholder="Enter title..."
                            autoFocus
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Content
                        </label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full h-64 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-slate-200 focus:border-amber-500 focus:outline-none resize-none font-mono text-sm"
                            placeholder="Write your notes here..."
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-2 p-4 border-t border-slate-700">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded text-white font-bold transition-colors flex items-center gap-2"
                    >
                        <Save size={16} />
                        Save
                    </button>
                </div>
            </div>
        </div>
    );

    // Use createPortal to render at document.body level
    return createPortal(modalContent, document.body);
}
