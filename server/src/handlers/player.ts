import type { Match, Position, Rotation, BodyRegion, RegionPaint, PoseType } from '@shared/types';

export function setupPlayerHandlers(io: any, socket: any, gameRooms: Map<string, Match>, playerSockets: Map<string, string>) {
  socket.on('player:move', (data: { position: Position; rotation: Rotation }) => {
    const matchId = playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    const player = match?.players.find(p => p.id === socket.id);
    if (!player) return;
    if (match!.phase === 'preparation' && player.team === 'seeker') return;
    if (match!.phase === 'searching' && player.team === 'hider') return;

    player.position = { x: clamp(data.position.x, -100, 100), y: clamp(data.position.y, 0, 50), z: clamp(data.position.z, -100, 100) };
    player.rotation = { x: clamp(data.rotation.x, -Math.PI, Math.PI), y: clamp(data.rotation.y, -Math.PI, Math.PI), z: clamp(data.rotation.z, -Math.PI, Math.PI) };
    socket.to(matchId!).emit('player:updated', { player });
  });

  socket.on('player:paint', (data: { region: BodyRegion; paint: RegionPaint }) => {
    const matchId = playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    const player = match?.players.find(p => p.id === socket.id);
    if (player && match!.phase === 'preparation') {
      player.paintData.bodyRegions[data.region] = data.paint;
      io.to(matchId!).emit('player:updated', { player });
    }
  });

  socket.on('player:pose', (data: { pose: PoseType }) => {
    const matchId = playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    const player = match?.players.find(p => p.id === socket.id);
    if (player) {
      player.pose = data.pose;
      io.to(matchId!).emit('player:updated', { player });
    }
  });

  socket.on('chat:send', (data: { message: string }) => {
    const matchId = playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    const player = match?.players.find(p => p.id === socket.id);
    if (player) io.to(matchId!).emit('chat:message', { playerId: socket.id, playerName: player.name, message: data.message.slice(0, 200), timestamp: Date.now() });
  });
}

function clamp(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, v)); }
