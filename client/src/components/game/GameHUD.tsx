import { useGameStore } from '../../stores/gameStore';
import { useSocket } from '../../hooks/useSocket';
import { formatTime } from '../../lib/utils';
import type { BodyRegion, PoseType } from '@shared/types';

const BODY_REGIONS: { id: BodyRegion; name: string }[] = [
  { id: 'head', name: 'Head' }, { id: 'torso', name: 'Torso' }, { id: 'leftArm', name: 'L Arm' }, { id: 'rightArm', name: 'R Arm' },
  { id: 'leftLeg', name: 'L Leg' }, { id: 'rightLeg', name: 'R Leg' }, { id: 'leftFoot', name: 'L Foot' }, { id: 'rightFoot', name: 'R Foot' },
];

const POSES: { id: PoseType; name: string }[] = [
  { id: 'standing', name: 'Standing' }, { id: 'leaning', name: 'Leaning' }, { id: 'crouching', name: 'Crouch' },
  { id: 'sitting', name: 'Sitting' }, { id: 'handsUp', name: 'Hands Up' }, { id: 'armsCrossed', name: 'Crossed' },
];

export default function GameHUD() {
  const { match, phase, phaseTimeRemaining, localPlayerId, currentTeam, showColorPicker, setShowColorPicker, showPosePicker, setShowPosePicker, currentPose, setCurrentPose } = useGameStore();
  const { updatePlayerPaint, setPose } = useSocket();
  const localPlayer = match?.players.find(p => p.id === localPlayerId);

  if (phase === 'lobby') return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-auto">
        <div className="glass px-4 py-2">
          <div className="text-sm text-white/60 uppercase tracking-wider">{phase}</div>
          <div className="text-3xl font-bold text-white">{formatTime(phaseTimeRemaining)}</div>
        </div>
        <div className="glass px-4 py-2">
          <div className="text-sm text-white/60">Team</div>
          <div className={`text-xl font-bold ${currentTeam === 'hider' ? 'text-emerald-400' : 'text-red-400'}`}>{currentTeam?.toUpperCase()}</div>
        </div>
        <div className="glass px-4 py-2">
          <div className="text-sm text-white/60">Players</div>
          <div className="text-xl font-bold text-white">{match?.players.length || 0}</div>
        </div>
      </div>

      {/* Center messages */}
      {phase === 'preparation' && currentTeam === 'hider' && (
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-center pointer-events-none">
          <div className="text-2xl font-bold text-white animate-pulse">PAINT YOURSELF TO BLEND IN!</div>
          <div className="text-white/60 mt-2">Use tools below</div>
        </div>
      )}

      {/* Bottom toolbar */}
      {phase === 'preparation' && currentTeam === 'hider' && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="glass px-6 py-3 flex gap-4">
            <button onClick={() => setShowColorPicker(!showColorPicker)} className={`px-4 py-2 rounded-lg ${showColorPicker ? 'bg-primary-500 text-white' : 'bg-surface-light hover:bg-surface-medium text-white'}`}>
              <span className="text-2xl">🎨</span><span className="text-xs block">Paint</span>
            </button>
            <button onClick={() => setShowPosePicker(!showPosePicker)} className={`px-4 py-2 rounded-lg ${showPosePicker ? 'bg-primary-500 text-white' : 'bg-surface-light hover:bg-surface-medium text-white'}`}>
              <span className="text-2xl">🕺</span><span className="text-xs block">Pose</span>
            </button>
          </div>
        </div>
      )}

      {/* Color Picker */}
      {showColorPicker && phase === 'preparation' && currentTeam === 'hider' && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="glass p-4 w-64">
            <h3 className="text-lg font-bold text-white mb-3">Color Picker</h3>
            <div className="grid grid-cols-4 gap-1 mb-3">
              {BODY_REGIONS.map(r => (
                <button key={r.id} onClick={() => { updatePlayerPaint(r.id, { color: '#8b4513', opacity: 1 }); }}
                  className="px-2 py-1 text-xs rounded bg-surface-light hover:bg-primary-500 text-white">
                  {r.name}
                </button>
              ))}
            </div>
            <input type="color" defaultValue="#ffffff" className="w-full h-10 rounded cursor-pointer" />
            <div className="mt-3 grid grid-cols-7 gap-1">
              {['#ffffff', '#000000', '#8b4513', '#2e4a2e', '#191970', '#8b0000', '#ffd700', '#555555', '#c0c0c0', '#556b2f', '#4169e1', '#b22222', '#daa520', '#808080'].map(c => (
                <button key={c} className="w-6 h-6 rounded border border-white/20 hover:scale-110" style={{ background: c }} onClick={() => {}} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pose Picker */}
      {showPosePicker && phase === 'preparation' && currentTeam === 'hider' && (
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="glass p-4 w-48">
            <h3 className="text-lg font-bold text-white mb-3">Select Pose</h3>
            <div className="space-y-2">
              {POSES.map(p => (
                <button key={p.id} onClick={() => { setCurrentPose(p.id); setPose(p.id); }}
                  className={`w-full p-2 rounded-lg text-left ${currentPose === p.id ? 'bg-primary-500 text-white' : 'bg-surface-light hover:bg-surface-medium text-white/80'}`}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Player state */}
      {localPlayer?.state === 'caught' && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <div className="text-4xl font-bold text-red-400">CAUGHT!</div>
          <div className="text-white/60">Spectating...</div>
        </div>
      )}
    </div>
  );
}
