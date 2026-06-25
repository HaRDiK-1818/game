import type { Match, Player } from '@shared/types';
import { v4 as uuidv4 } from 'uuid';

export function setupMatchHandlers(io: any, socket: any, gameRooms: Map<string, Match>, playerSockets: Map<string, string>) {
  socket.on('match:create', (data: { isPrivate: boolean; maxPlayers: number }) => {
    const matchId = uuidv4();
    const code = generateMatchCode();
    const userId = socket.handshake.auth?.userId || socket.id;
    const userName = socket.handshake.auth?.userName || `Player_${socket.id.slice(0, 4)}`;

    const hostPlayer: Player = {
      id: socket.id, userId, name: userName, team: 'hider', state: 'alive',
      position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 },
      pose: 'standing', paintData: createDefaultPaintData(), score: 0, isBot: false,
    };

    const match: Match = {
      id: matchId, code, hostId: socket.id, map: 'office', phase: 'lobby',
      players: [hostPlayer], maxPlayers: data.maxPlayers || 8,
      isPrivate: data.isPrivate, roundTime: 300, preparationTime: 60, createdAt: new Date(),
    };

    gameRooms.set(matchId, match);
    playerSockets.set(socket.id, matchId);
    socket.join(matchId);
    socket.emit('match:created', { match });
  });

  socket.on('match:join', (data: { code: string }) => {
    const match = Array.from(gameRooms.values()).find(m => m.code === data.code);
    if (!match) return socket.emit('error', { message: 'Match not found' });
    if (match.players.length >= match.maxPlayers) return socket.emit('error', { message: 'Match is full' });
    if (match.phase !== 'lobby') return socket.emit('error', { message: 'Match in progress' });

    const newPlayer: Player = {
      id: socket.id,
      userId: socket.handshake.auth?.userId || socket.id,
      name: socket.handshake.auth?.userName || `Player_${socket.id.slice(0, 4)}`,
      team: 'hider', state: 'alive',
      position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 },
      pose: 'standing', paintData: createDefaultPaintData(), score: 0, isBot: false,
    };

    match.players.push(newPlayer);
    playerSockets.set(socket.id, match.id);
    socket.join(match.id);
    socket.emit('match:joined', { match, playerId: socket.id });
    io.to(match.id).emit('match:updated', { match });
  });

  socket.on('match:leave', () => {
    const matchId = playerSockets.get(socket.id);
    if (!matchId) return;
    const match = gameRooms.get(matchId);
    if (!match) return;
    match.players = match.players.filter(p => p.id !== socket.id);
    socket.leave(matchId);
    playerSockets.delete(socket.id);
    if (match.players.length === 0) gameRooms.delete(matchId);
    else io.to(matchId).emit('match:updated', { match });
    socket.emit('match:left');
  });
}

function generateMatchCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function createDefaultPaintData(): import('@shared/types').PaintData {
  const regions = { head: true, torso: true, leftArm: true, rightArm: true, leftLeg: true, rightLeg: true, leftFoot: true, rightFoot: true };
  const result: Record<string, { color: string; opacity: number }> = {};
  for (const region of Object.keys(regions)) result[region] = { color: '#ffffff', opacity: 1 };
  return { bodyRegions: result as any };
}
