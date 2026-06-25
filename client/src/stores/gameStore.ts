import { create } from 'zustand';
import type { Match, GamePhase, Team, MapType, PaintData, PoseType } from '@shared/types';

interface User { id: string; email: string; name: string; }

interface GameState {
  user: User | null;
  setUser: (user: User | null) => void;
  match: Match | null;
  setMatch: (match: Match | null) => void;
  localPlayerId: string | null;
  setLocalPlayerId: (id: string | null) => void;
  phase: GamePhase;
  setPhase: (phase: GamePhase) => void;
  phaseTimeRemaining: number;
  setPhaseTimeRemaining: (t: number) => void;
  currentTeam: Team | null;
  setCurrentTeam: (team: Team | null) => void;
  currentMap: MapType;
  setCurrentMap: (map: MapType) => void;
  paintData: PaintData;
  updatePaintRegion: (region: string, color: string, opacity: number) => void;
  currentPose: PoseType;
  setCurrentPose: (pose: PoseType) => void;
  showColorPicker: boolean;
  setShowColorPicker: (show: boolean) => void;
  showPosePicker: boolean;
  setShowPosePicker: (show: boolean) => void;
}

const DEFAULT_PAINT: PaintData = {
  bodyRegions: { head: { color: '#ffffff', opacity: 1 }, torso: { color: '#ffffff', opacity: 1 }, leftArm: { color: '#ffffff', opacity: 1 }, rightArm: { color: '#ffffff', opacity: 1 }, leftLeg: { color: '#ffffff', opacity: 1 }, rightLeg: { color: '#ffffff', opacity: 1 }, leftFoot: { color: '#ffffff', opacity: 1 }, rightFoot: { color: '#ffffff', opacity: 1 } }
};

export const useGameStore = create<GameState>((set) => ({
  user: null, setUser: (user) => set({ user }),
  match: null, setMatch: (match) => set({ match }),
  localPlayerId: null, setLocalPlayerId: (id) => set({ localPlayerId: id }),
  phase: 'lobby', setPhase: (phase) => set({ phase }),
  phaseTimeRemaining: 0, setPhaseTimeRemaining: (t) => set({ phaseTimeRemaining: t }),
  currentTeam: null, setCurrentTeam: (team) => set({ currentTeam: team }),
  currentMap: 'office', setCurrentMap: (map) => set({ currentMap: map }),
  paintData: { ...DEFAULT_PAINT }, updatePaintRegion: (region, color, opacity) => set((s) => ({ paintData: { ...s.paintData, bodyRegions: { ...s.paintData.bodyRegions, [region]: { color, opacity } } } })),
  currentPose: 'standing', setCurrentPose: (pose) => set({ currentPose: pose }),
  showColorPicker: false, setShowColorPicker: (show) => set({ showColorPicker: show }),
  showPosePicker: false, setShowPosePicker: (show) => set({ showPosePicker: show }),
}));
