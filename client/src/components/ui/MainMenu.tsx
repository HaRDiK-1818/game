import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import { useSocket } from '../../hooks/useSocket';

export default function MainMenu() {
  const navigate = useNavigate();
  const { user } = useGameStore();
  const { createMatch, joinMatch } = useSocket();
  const [joinCode, setJoinCode] = useState('');
  const [showJoin, setShowJoin] = useState(false);

  const handleCreate = (isPrivate: boolean) => {
    createMatch(isPrivate, 8);
    navigate('/lobby');
  };

  const handleJoin = () => {
    if (joinCode.length === 6) {
      joinMatch(joinCode);
      navigate('/lobby');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-dark via-surface-medium to-surface-dark flex flex-col items-center justify-center">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>CAMOUFLAGE HUNT</h1>
        <p className="text-white/60 text-lg">Paint yourself to blend in. Hide from seekers or hunt the hiders.</p>
      </div>

      <div className="flex flex-col gap-4 w-64">
        <button onClick={() => handleCreate(false)} className="btn btn-primary text-lg py-4">Play Now</button>
        <button onClick={() => handleCreate(true)} className="btn btn-secondary text-lg py-4">Create Private Room</button>
        <button onClick={() => setShowJoin(true)} className="btn btn-secondary text-lg py-4">Join with Code</button>
        <div className="text-center mt-4 text-white/60 text-sm">
          {user ? `Hi, ${user.name}` : 'Playing as Guest'}
        </div>
      </div>

      {showJoin && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="glass p-6 w-80">
            <h2 className="text-xl font-bold text-white mb-4">Join Room</h2>
            <input type="text" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="XXXXXX" maxLength={6} className="input text-center text-2xl tracking-widest mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setShowJoin(false)} className="flex-1 btn btn-secondary">Cancel</button>
              <button onClick={handleJoin} disabled={joinCode.length !== 6} className="flex-1 btn btn-primary disabled:opacity-50">Join</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
