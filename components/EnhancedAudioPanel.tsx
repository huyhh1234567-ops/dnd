import { Playlist, AmbientSound } from '../types';
import { Music, Volume2, Play, Pause, Plus, MapPin } from 'lucide-react';

interface EnhancedAudioPanelProps {
    playlists: Playlist[];
    ambientSounds: AmbientSound[];
    currentPlaylist?: string | null;
    onPlayPlaylist: (playlistId: string) => void;
    onStopPlaylist: () => void;
    onCreatePlaylist: () => void;
    onPlaceAmbientSound: () => void;
}

export function EnhancedAudioPanel({
    playlists,
    ambientSounds,
    currentPlaylist,
    onPlayPlaylist,
    onStopPlaylist,
    onCreatePlaylist,
    onPlaceAmbientSound
}: EnhancedAudioPanelProps) {
    return (
        <div className="bg-slate-900 border border-slate-600 rounded-lg h-full flex flex-col">
            {/* Playlists */}
            <div className="p-4 border-b border-slate-700">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Music size={20} className="text-amber-500" />
                        <h3 className="font-bold">Playlists</h3>
                    </div>
                    <button
                        onClick={onCreatePlaylist}
                        className="p-2 bg-amber-600 hover:bg-amber-500 rounded"
                    >
                        <Plus size={14} />
                    </button>
                </div>

                <div className="space-y-2">
                    {playlists.map((playlist) => (
                        <div
                            key={playlist.id}
                            className={`p-2 rounded border ${currentPlaylist === playlist.id
                                ? 'bg-amber-900/30 border-amber-600'
                                : 'bg-slate-800 border-slate-600'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold text-sm">{playlist.name}</div>
                                    <div className="text-xs text-slate-500">
                                        {playlist.tracks?.length || 0} tracks
                                    </div>
                                </div>
                                <button
                                    onClick={() =>
                                        currentPlaylist === playlist.id
                                            ? onStopPlaylist()
                                            : onPlayPlaylist(playlist.id)
                                    }
                                    className="p-2 bg-slate-700 hover:bg-slate-600 rounded"
                                >
                                    {currentPlaylist === playlist.id ? (
                                        <Pause size={14} />
                                    ) : (
                                        <Play size={14} />
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Ambient Sounds */}
            <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Volume2 size={20} className="text-blue-400" />
                        <h3 className="font-bold">Ambient Sounds</h3>
                    </div>
                    <button
                        onClick={onPlaceAmbientSound}
                        className="p-2 bg-blue-600 hover:bg-blue-500 rounded"
                    >
                        <MapPin size={14} />
                    </button>
                </div>

                <div className="space-y-1">
                    {ambientSounds.map((sound) => (
                        <div
                            key={sound.id}
                            className="p-2 bg-slate-800 rounded text-xs"
                        >
                            <div className="font-bold">{sound.name}</div>
                            <div className="text-slate-500">
                                Radius: {sound.radius}ft • Vol: {Math.round(sound.volume * 100)}%
                            </div>
                        </div>
                    ))}
                    {ambientSounds.length === 0 && (
                        <div className="text-center text-slate-500 py-4 text-xs">
                            No ambient sounds placed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
