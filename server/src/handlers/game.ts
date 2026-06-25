import type { Match, GamePhase, Team, MapType } from '@shared/types';

type SpawnPoint = [number, number, number];

const MAP_SPAWNS: Record<MapType, { hiders: SpawnPoint[]; seekers: SpawnPoint[] }> = {
  office: { hiders: [[-15, 1, 5], [-10, 1, 8], [5, 1, -3], [10, 1, 6]], seekers: [[0, 1, -20]] },
  warehouse: { hiders: [[-20, 1, 10], [15, 1, 15], [-10, 1, -5]], seekers: [[0, 1, -25]] },
  museum: { hiders: [[-10, 1, 0], [10, 1, 5], [0, 1, 15]], seekers: [[-5, 1, -20]] },
  mall: { hiders: [[15, 1, 10], [-8, 1, -5], [0, 1, 20]], seekers: [[0, 1, -15]] },
  school: { hiders: [[-12, 1, 8], [8, 1, -10], [5, 1, 12]], seekers: [[-2, 1, -18]] },
  subway: { hiders: [[-8, 1, 5], [10, 1, -3], [0, 1, 15]], seekers: [[-15, 1, 0]] },
  japanese_street: { hiders: [[5, 1, 10], [-10, 1, 5], [15, 1, -8]], seekers: [[-12, 1, -15]] },
  factory: { hiders: [[-15, 1, 8], [12, 1, -10], [0, 1, 5]], seekers: [[0, 1, -22]] },
  hotel: { hiders: [[-8, 1, 3], [10, 1, 8], [5, 1, -5]], seekers: [[-2, 1, -18]] },
  castle: { hiders: [[-12, 1, 15], [8, 1, 10], [-5, 1, -8]], seekers: [[0, 1, -20]] },
};

export function setupGameHandlers(io: any, socket: any, gameRooms: Map<string, Match>, _playerSockets: Map<string, string>) {
  socket.on('match:start', () => {
    const matchId = _playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    if (!match || match.hostId !== socket.id) return;
    if (match.players.length < 2) return socket.emit('error', { message: 'Need 2+ players' });

    assignTeams(match);
    match.phase = 'map-vote';
    io.to(matchId!).emit('match:updated', { match });
    io.to(matchId!).emit('phase:changed', { phase: 'map-vote', timeRemaining: 20 });
    setTimeout(() => advanceToPreparation(io, match, matchId!, gameRooms), 20000);
  });

  socket.on('map:vote', (data: { map: MapType }) => {
    const matchId = _playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    if (match && match.phase === 'map-vote') {
      match.map = data.map;
      io.to(matchId!).emit('match:updated', { match });
    }
  });

  socket.on('player:tag', (data: { targetId: string }) => {
    const matchId = _playerSockets.get(socket.id);
    const match = matchId ? gameRooms.get(matchId) : null;
    if (!match || match.phase !== 'searching') return;
    const seeker = match.players.find(p => p.id === socket.id);
    const target = match.players.find(p => p.id === data.targetId);
    if (!seeker || !target || seeker.team !== 'seeker' || target.team !== 'hider' || target.state !== 'alive') return;

    const dx = seeker.position.x - target.position.x;
    const dz = seeker.position.z - target.position.z;
    if (Math.sqrt(dx * dx + dz * dz) > 3) return;

    target.state = 'caught';
    io.to(matchId!).emit('player:updated', { player: target });

    if (match.players.filter(p => p.team === 'hider' && p.state === 'alive').length === 0) {
      endGame(io, match, matchId!, 'seeker', gameRooms);
    }
  });
}

function assignTeams(match: Match): void {
  const shuffled = [...match.players].sort(() => Math.random() - 0.5);
  const seekerCount = Math.max(1, Math.floor(shuffled.length * 0.25));
  shuffled.forEach((p, i) => p.team = i < seekerCount ? 'seeker' : 'hider');
}

function advanceToPreparation(io: any, match: Match, matchId: string, gameRooms: Map<string, Match>): void {
  if (match.phase !== 'map-vote') return;
  match.phase = 'preparation';
  const spawns = MAP_SPAWNS[match.map];
  let hi = 0, si = 0;
  match.players.forEach(p => {
    const spawn = p.team === 'hider' ? spawns.hiders[hi++ % spawns.hiders.length] : spawns.seekers[si++ % spawns.seekers.length];
    p.position = { x: spawn[0], y: spawn[1], z: spawn[2] };
  });
  io.to(matchId).emit('match:updated', { match });
  io.to(matchId).emit('phase:changed', { phase: 'preparation', timeRemaining: match.preparationTime });
  setTimeout(() => advanceToSearching(io, match, matchId, gameRooms), match.preparationTime * 1000);
}

function advanceToSearching(io: any, match: Match, matchId: string, gameRooms: Map<string, Match>): void {
  if (match.phase !== 'preparation') return;
  match.phase = 'searching';
  io.to(matchId).emit('match:updated', { match });
  io.to(matchId).emit('phase:changed', { phase: 'searching', timeRemaining: match.roundTime });
  setTimeout(() => {
    if (match.phase === 'searching') {
      const aliveHiders = match.players.filter(p => p.team === 'hider' && p.state === 'alive');
      endGame(io, match, matchId, aliveHiders.length > 0 ? 'hider' : 'seeker', gameRooms);
    }
  }, match.roundTime * 1000);
}

function endGame(io: any, match: Match, matchId: string, _winners: Team, _gameRooms: Map<string, Match>): void {
  match.phase = 'results';
  const survivors = match.players.filter(p => p.team === 'hider' && p.state === 'alive').map(p => p.id);
  io.to(matchId).emit('game:over', { winners: _winners, survivors });
  io.to(matchId).emit('phase:changed', { phase: 'results', timeRemaining: 15 });
  setTimeout(() => {
    match.phase = 'lobby';
    match.players.forEach(p => { p.state = 'alive'; p.team = 'hider'; });
    io.to(matchId).emit('match:updated', { match });
    io.to(matchId).emit('phase:changed', { phase: 'lobby', timeRemaining: 0 });
  }, 15000);
}
