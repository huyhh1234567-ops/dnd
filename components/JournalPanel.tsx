import { useState } from 'react';
import { JournalEntry, JournalFolder } from '../types';
import { Book, Plus, Folder, ChevronRight, ChevronDown, FileText, Edit2, Trash2 } from 'lucide-react';

interface JournalPanelProps {
    entries: JournalEntry[];
    folders: JournalFolder[];
    onCreateEntry: () => void;
    onEditEntry: (entry: JournalEntry) => void;
    onDeleteEntry: (entryId: string) => void;
    onCreateFolder: () => void;
}

export function JournalPanel({
    entries,
    folders,
    onCreateEntry,
    onEditEntry,
    onDeleteEntry,
    onCreateFolder
}: JournalPanelProps) {
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState('');

    const toggleFolder = (folderId: string) => {
        const newExpanded = new Set(expandedFolders);
        if (newExpanded.has(folderId)) {
            newExpanded.delete(folderId);
        } else {
            newExpanded.add(folderId);
        }
        setExpandedFolders(newExpanded);
    };

    const filteredEntries = entries.filter(entry =>
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const rootEntries = filteredEntries.filter(e => !e.folderId);

    return (
        <div className="bg-slate-900 border border-slate-600 rounded-lg h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-slate-700">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Book size={20} className="text-amber-500" />
                        <h2 className="font-bold text-lg text-white">Journal</h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={onCreateFolder}
                            className="p-2 bg-slate-700 hover:bg-slate-600 rounded transition-colors"
                            title="New Folder"
                        >
                            <Folder size={16} />
                        </button>
                        <button
                            onClick={onCreateEntry}
                            className="p-2 bg-amber-600 hover:bg-amber-500 rounded transition-colors"
                            title="New Entry"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                </div>

                {/* Search */}
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search journal..."
                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
            </div>

            {/* Entries List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {/* Folders */}
                {folders.map((folder) => {
                    const isExpanded = expandedFolders.has(folder.id);
                    const folderEntries = filteredEntries.filter(e => e.folderId === folder.id);

                    return (
                        <div key={folder.id}>
                            <button
                                onClick={() => toggleFolder(folder.id)}
                                className="w-full flex items-center gap-2 p-2 hover:bg-slate-800 rounded transition-colors text-left"
                            >
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                <Folder size={16} className="text-blue-400" />
                                <span className="font-bold text-sm">{folder.name}</span>
                                <span className="text-xs text-slate-500 ml-auto">({folderEntries.length})</span>
                            </button>

                            {isExpanded && (
                                <div className="ml-6 mt-1 space-y-1">
                                    {folderEntries.map((entry) => (
                                        <EntryItem
                                            key={entry.id}
                                            entry={entry}
                                            onEdit={onEditEntry}
                                            onDelete={onDeleteEntry}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Root Entries (no folder) */}
                {rootEntries.map((entry) => (
                    <EntryItem
                        key={entry.id}
                        entry={entry}
                        onEdit={onEditEntry}
                        onDelete={onDeleteEntry}
                    />
                ))}

                {filteredEntries.length === 0 && (
                    <div className="text-center text-slate-500 py-8">
                        {searchQuery ? 'No matching entries' : 'No journal entries yet'}
                    </div>
                )}
            </div>
        </div>
    );
}

function EntryItem({
    entry,
    onEdit,
    onDelete
}: {
    entry: JournalEntry;
    onEdit: (entry: JournalEntry) => void;
    onDelete: (id: string) => void;
}) {
    const [showActions, setShowActions] = useState(false);

    return (
        <div
            className="flex items-center gap-2 p-2 hover:bg-slate-800 rounded transition-colors group"
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <FileText size={16} className="text-slate-400" />
            <button
                onClick={() => onEdit(entry)}
                className="flex-1 text-left"
            >
                <div className="font-bold text-sm text-white">{entry.title}</div>
                <div className="text-xs text-slate-500 truncate">
                    {entry.content.substring(0, 50)}...
                </div>
            </button>

            {showActions && (
                <div className="flex gap-1 ml-auto">
                    <button
                        onClick={() => onEdit(entry)}
                        className="p-1 hover:bg-slate-700 rounded"
                        title="Edit"
                    >
                        <Edit2 size={12} className="text-blue-400" />
                    </button>
                    <button
                        onClick={() => onDelete(entry.id)}
                        className="p-1 hover:bg-slate-700 rounded"
                        title="Delete"
                    >
                        <Trash2 size={12} className="text-red-400" />
                    </button>
                </div>
            )}
        </div>
    );
}
