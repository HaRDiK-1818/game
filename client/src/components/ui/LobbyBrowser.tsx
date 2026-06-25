import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import { useSocket } from '../../hooks/useSocket';
import type { MapType } from '@shared/types';

const MAPS: { id: MapType; name: string; icon: string }[] = [
  { id: 'office', name: 'Office', icon: '🏢' },
  { id: 'warehouse', name: 'Warehouse', icon: '🏭' },
  { id: 'museum', name: 'Museum', icon: '🏛️' },
  { id: 'mall', name: 'Mall', icon: '🛒' },
  { id: 'school', name: 'School', icon: '🏫' },
  { id: 'subway', name: 'Subway', icon: '🚇' },
  { id: 'japanese_street', name: 'Japanese St', icon: '🏯' },
  { id: 'factory', name: 'Factory', icon: '🏚️' },
  { id: 'hotel', name: 'Hotel', icon: '🏨' },
  { id: 'castle', name: 'Castle', icon: '🏰' },
];

export default function LobbyBrowser() {
  const navigate = useNavigate();
  const { match, localPlayerId } = useGameStore();
  const { leaveMatch, startMatch, voteMap } = useSocket();
  const [selectedMap, setSelectedMap] = useState<MapType>('office');
  const [chat, setChat] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => { if (match) setSelectedMap(match.map); }, [match]);

  if (!match) {
    return (
      <div className="min-h-screen bg-surface-dark p-6">
        <button onClick={() => navigate('/')} className="text-white/60 hover:text-white mb-8">← Back</button>
        <div className="text-white/60 text-center py-12">Connected. Create a match from the main menu.</div>
      </div>
    );
  }

  const isHost = match.hostId === localPlayerId;
  const canStart = match.players.length >= 2;

  return (
    <div className="min-h-screen bg-surface-dark p-6">
      <div className="max-w-4xl mx-auto">
        <div className="glass p-4 mb-6 flex justify-between items-center">
          <div>
            <div className="text-sm text-white/60">Room Code</div>
            <div className="text-2xl font-mono font-bold text-white">{match.code}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-white/60">Players</div>
            <div className="text-xl font-bold text-white">{match.players.length} / {match.maxPlayers}</div>
          </div>
          <button onClick={() => { leaveMatch(); navigate('/'); }} className="btn btn-secondary">Leave</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 glass p-6">
            <h2 className="text-lg font-bold text-white mb-4">Vote for Map</h2>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              {MAPS.map(m => (
                <button key={m.id} onClick={() => { setSelectedMap(m.id); voteMap(m.id); }}
                  className={`p-3 rounded-lg ${selectedMap === m.id ? 'bg-primary-500 text-white' : 'bg-surface-light hover:bg-surface-medium text-white/80'}`}>
                  <div className="text-2xl">{m.icon}</div>
                  <div className="text-xs">{m.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass p-6">
            <h2 className="text-lg font-bold text-white mb-4">Players</h2>
            <div className="space-y-2 max-h-40 overflow-auto">
              {match.players.map(p => (
                <div key={p.id} className={`p-2 rounded ${p.id === localPlayerId ? 'bg-primary-500/30' : 'bg-surface-light'}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${p.team === 'seeker' ? 'bg-red-400' : 'bg-emerald-400'}`} />
                    <span className="text-white text-sm">{p.name}</span>
                    {p.id === match.hostId && <span className="text-xs bg-yellow-500/30 text-yellow-400 px-1 rounded">Host</span>}
                  </div>
                </div>
              ))}
            </div>
            {isHost ? (
              <button onClick={() => { startMatch(); navigate('/game/' + match.id); }} disabled={!canStart}
                className={`w-full mt-4 btn ${canStart ? 'btn-primary' : 'btn-secondary opacity-50'}`}>
                {match.players.length < 2 ? 'Waiting for players...' : 'Start Game'}
              </button>
            ) : <div className="text-center text-white/60 mt-4 text-sm">Waiting for host...</div>}
          </div>
        </div>

        <div className="glass p-6 mt-6">
          <h2 className="text-lg font-bold text-white mb-4">Chat</h2>
          <div className="h-24 overflow-auto mb-4">
            {chat.length === 0 ? <div className="text-white/40 text-center text-sm">Messages appear here...</div>
              : chat.map((m, i) => <div key={i} className="text-white text-sm">{m}</div>)}
          </div>
          <form onSubmit={e => { e.preventDefault(); if (chatInput.trim()) { setChat([...chat, `You: ${chatInput}`]); setChatInput(''); } }} className="flex gap-2">
            <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Type a message..." className="flex-1 input" />
            <button type="submit" className="btn btn-primary">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}
