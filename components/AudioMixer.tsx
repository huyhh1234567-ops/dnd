import React, { useRef, useEffect, useState } from 'react';
import { Asset, AudioChannel, PlayingTrack } from '../types';
import { Volume2, VolumeX, Play, Pause, Music, Wind, Zap, Plus, X, Search } from 'lucide-react';
import { getAudioLibrary } from '../utils/assetUtils';

interface AudioMixerProps {
    channels: AudioChannel[];
    assets: Asset[];
    onAddTrack: (channelId: string, assetId: string) => void;
    onUpdateTrack: (channelId: string, trackId: string, updates: Partial<PlayingTrack>) => void;
    onRemoveTrack: (channelId: string, trackId: string) => void;
    onCreateAsset?: (asset: Asset) => void;
}

export const AudioMixer: React.FC<AudioMixerProps> = ({ channels, assets, onAddTrack, onUpdateTrack, onRemoveTrack, onCreateAsset }) => {
    const getIcon = (id: string) => {
        switch (id) {
            case 'music': return <Music size={14} className="text-purple-400" />;
            case 'ambience': return <Wind size={14} className="text-blue-400" />;
            case 'sfx': return <Zap size={14} className="text-yellow-400" />;
            default: return <Volume2 size={14} />;
        }
    };

    return (
        <div className="space-y-3">
            {channels.map(channel => (
                <ChannelSection
                    key={channel.id}
                    channel={channel}
                    assets={assets}
                    icon={getIcon(channel.id)}
                    onAddTrack={(assetId) => onAddTrack(channel.id, assetId)}
                    onUpdateTrack={(trackId, updates) => onUpdateTrack(channel.id, trackId, updates)}
                    onRemoveTrack={(trackId) => onRemoveTrack(channel.id, trackId)}
                    onCreateAsset={onCreateAsset}
                />
            ))}
        </div>
    );
};

const ChannelSection: React.FC<{
    channel: AudioChannel;
    assets: Asset[];
    icon: React.ReactNode;
    onAddTrack: (assetId: string) => void;
    onUpdateTrack: (trackId: string, updates: Partial<PlayingTrack>) => void;
    onRemoveTrack: (trackId: string) => void;
    onCreateAsset?: (asset: Asset) => void;
}> = ({ channel, assets, icon, onAddTrack, onUpdateTrack, onRemoveTrack, onCreateAsset }) => {
    const [showLibrary, setShowLibrary] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Get audio library for this channel
    const audioLibrary = getAudioLibrary(channel.id);

    // Filter library by search
    const filteredLibrary = audioLibrary.filter(audio =>
        audio.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectFromLibrary = (audioUrl: string, audioName: string) => {
        // Find or create asset
        let existingAsset = assets.find(a => a.url === audioUrl);

        if (!existingAsset && onCreateAsset) {
            // Create new asset
            const newAsset: Asset = {
                id: crypto.randomUUID(),
                name: audioName,
                type: 'audio',
                category: channel.id as 'music' | 'ambience' | 'sfx',
                url: audioUrl
            };

            onCreateAsset(newAsset);
            onAddTrack(newAsset.id);
        } else if (existingAsset) {
            onAddTrack(existingAsset.id);
        }

        setShowLibrary(false);
        setSearchQuery('');
    };

    return (
        <div className="bg-slate-900 p-2 rounded border border-slate-700 relative">
            {/* Channel Header */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-slate-300 capitalize text-xs font-bold">
                    {icon} {channel.id}
                </div>
                <button
                    onClick={() => setShowLibrary(!showLibrary)}
                    className={`p-1 rounded text-xs transition-colors ${showLibrary
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white'
                        }`}
                    title="Add Track"
                >
                    {showLibrary ? <X size={12} /> : <Plus size={12} />}
                </button>
            </div>

            {/* Library Dropdown - Compact */}
            {showLibrary && (
                <div className="mb-2 bg-slate-800 border border-slate-600 rounded p-2">
                    {/* Search */}
                    <div className="relative mb-1.5">
                        <Search size={10} className="absolute left-1.5 top-1.5 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-6 pr-2 py-1 text-[10px] bg-slate-900 border border-slate-700 rounded text-slate-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                            autoFocus
                        />
                    </div>

                    {/* Results - Compact List */}
                    <div className="max-h-32 overflow-y-auto space-y-0.5">
                        {filteredLibrary.length === 0 ? (
                            <div className="text-center text-slate-600 text-[10px] italic py-2">
                                {searchQuery ? 'No matches' : 'No files'}
                            </div>
                        ) : (
                            filteredLibrary.map((audio, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSelectFromLibrary(audio.url, audio.name)}
                                    className="w-full text-left px-1.5 py-1 text-[10px] text-slate-300 hover:bg-slate-700 rounded truncate flex items-center gap-1.5 group"
                                >
                                    <Plus size={10} className="text-slate-500 group-hover:text-emerald-400 shrink-0" />
                                    <span className="truncate">{audio.name}</span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Tracks List */}
            <div className="space-y-1 max-h-48 overflow-y-auto">
                {channel.tracks.length === 0 ? (
                    <div className="text-center text-slate-600 text-[10px] italic py-2">
                        No tracks
                    </div>
                ) : (
                    channel.tracks.map(track => (
                        <TrackControl
                            key={track.id}
                            track={track}
                            asset={assets.find(a => a.id === track.assetId)}
                            onUpdate={(updates) => onUpdateTrack(track.id, updates)}
                            onRemove={() => onRemoveTrack(track.id)}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

const TrackControl: React.FC<{
    track: PlayingTrack;
    asset?: Asset;
    onUpdate: (updates: Partial<PlayingTrack>) => void;
    onRemove: () => void;
}> = ({ track, asset, onUpdate, onRemove }) => {
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = track.volume;
            if (track.playing && asset) {
                audioRef.current.play().catch(e => console.log("Audio play failed", e));
            } else {
                audioRef.current.pause();
            }
        }
    }, [track.playing, track.volume, asset]);

    if (!asset) return null;

    return (
        <div className="bg-slate-800 p-2 rounded border border-slate-700">
            {/* Track Header */}
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                    <button
                        onClick={() => onUpdate({ playing: !track.playing })}
                        className={`p-1 rounded-full shrink-0 ${track.playing ? 'bg-emerald-500 text-black' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    >
                        {track.playing ? <Pause size={10} fill="currentColor" /> : <Play size={10} fill="currentColor" />}
                    </button>
                    <span className="text-xs text-slate-300 truncate">{asset.name}</span>
                </div>
                <button
                    onClick={onRemove}
                    className="p-1 rounded text-slate-500 hover:text-red-400 shrink-0"
                    title="Remove track"
                >
                    <X size={12} />
                </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onUpdate({ volume: track.volume === 0 ? 0.5 : 0 })}
                    className="text-slate-500 hover:text-white shrink-0"
                >
                    {track.volume === 0 ? <VolumeX size={10} /> : <Volume2 size={10} />}
                </button>
                <input
                    type="range"
                    min="0" max="1" step="0.05"
                    value={track.volume}
                    onChange={(e) => onUpdate({ volume: parseFloat(e.target.value) })}
                    className="flex-1 h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[9px] text-slate-500 w-8 text-right">{Math.round(track.volume * 100)}%</span>
            </div>

            {/* Hidden Audio Element */}
            {asset && (
                <audio
                    ref={audioRef}
                    src={asset.url}
                    loop={track.loop}
                    onEnded={() => {
                        if (!track.loop) onUpdate({ playing: false });
                    }}
                />
            )}
        </div>
    );
};
