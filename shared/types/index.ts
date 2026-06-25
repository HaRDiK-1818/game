export type Team = 'hider' | 'seeker';
export type GamePhase = 'lobby' | 'map-vote' | 'preparation' | 'searching' | 'results';
export type PlayerState = 'alive' | 'caught' | 'spectating';
export type MapType = 'office' | 'warehouse' | 'museum' | 'mall' | 'school' | 'subway' | 'japanese_street' | 'factory' | 'hotel' | 'castle';
export type BodyRegion = 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg' | 'leftFoot' | 'rightFoot';
export type PoseType = 'standing' | 'leaning' | 'crouching' | 'sitting' | 'handsUp' | 'armsCrossed' | 'lookingSideways' | 'againstWall' | 'corner';

export interface Position { x: number; y: number; z: number; }
export interface Rotation { x: number; y: number; z: number; }

export interface RegionPaint {
  color: string;
  opacity: number;
}

export interface PaintData {
  bodyRegions: Record<BodyRegion, RegionPaint>;
}

export interface Player {
  id: string;
  userId: string;
  name: string;
  team: Team;
  state: PlayerState;
  position: Position;
  rotation: Rotation;
  pose: PoseType;
  paintData: PaintData;
  score: number;
  isBot: boolean;
}

export interface Match {
  id: string;
  code: string;
  hostId: string;
  map: MapType;
  phase: GamePhase;
  players: Player[];
  maxPlayers: number;
  isPrivate: boolean;
  roundTime: number;
  preparationTime: number;
  createdAt: Date;
}
