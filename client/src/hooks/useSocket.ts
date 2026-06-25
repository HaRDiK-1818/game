import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../stores/gameStore';
import type { Match, Player, GamePhase } from '@shared/types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const { setMatch, setLocalPlayerId, setPhase, setPhaseTimeRemaining, setCurrentTeam, user } = useGameStore();

  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io(SOCKET_URL, { auth: { userId: user?.id ?? null, userName: user?.name ?? null }, transports: ['websocket', 'polling'] });
      const socket = socketRef.current;

      socket.on('match:created', (data: { match: Match }) => { setMatch(data.match); setLocalPlayerId(socket.id ?? null); setCurrentTeam('hider'); });
      socket.on('match:joined', (data: { match: Match; playerId: string }) => { setMatch(data.match); setLocalPlayerId(data.playerId); const p = data.match.players.find(x => x.id === data.playerId); if (p) setCurrentTeam(p.team); });
      socket.on('match:updated', (data: { match: Match }) => { setMatch(data.match); const lp = data.match.players.find(x => x.id === socketRef.current?.id); if (lp) setCurrentTeam(lp.team); });
      socket.on('match:left', () => { setMatch(null); setLocalPlayerId(null); setCurrentTeam(null); setPhase('lobby'); });
      socket.on('player:joined', (data: { player: Player }) => { const m = useGameStore.getState().match; if (m) setMatch({ ...m, players: [...m.players, data.player] }); });
      socket.on('player:left', (data: { playerId: string }) => { const m = useGameStore.getState().match; if (m) setMatch({ ...m, players: m.players.filter(p => p.id !== data.playerId) }); });
      socket.on('player:updated', (data: { player: Player }) => { const m = useGameStore.getState().match; if (m) setMatch({ ...m, players: m.players.map(p => p.id === data.player.id ? data.player : p) }); });
      socket.on('phase:changed', (data: { phase: GamePhase; timeRemaining: number }) => { setPhase(data.phase); setPhaseTimeRemaining(data.timeRemaining); });
      socket.on('game:over', () => setPhase('results'));
      socket.on('error', (data: { message: string }) => console.error(data.message));
    }
    return () => { socketRef.current?.disconnect(); socketRef.current = null; };
  }, [setMatch, setLocalPlayerId, setPhase, setPhaseTimeRemaining, setCurrentTeam, user]);

  const createMatch = useCallback((isPrivate: boolean, maxPlayers: number) => socketRef.current?.emit('match:create', { isPrivate, maxPlayers }), []);
  const joinMatch = useCallback((code: string) => socketRef.current?.emit('match:join', { code }), []);
  const leaveMatch = useCallback(() => socketRef.current?.emit('match:leave'), []);
  const startMatch = useCallback(() => socketRef.current?.emit('match:start'), []);
  const updatePlayerPosition = useCallback((pos: {x:number;y:number;z:number}, rot: {x:number;y:number;z:number}) => socketRef.current?.emit('player:move', { position: pos, rotation: rot }), []);
  const updatePlayerPaint = useCallback((region: string, paint: {color:string;opacity:number}) => socketRef.current?.emit('player:paint', { region, paint }), []);
  const setPose = useCallback((pose: string) => socketRef.current?.emit('player:pose', { pose }), []);
  const voteMap = useCallback((map: string) => socketRef.current?.emit('map:vote', { map }), []);
  const sendChat = useCallback((message: string) => socketRef.current?.emit('chat:send', { message }), []);
  const tagPlayer = useCallback((targetId: string) => socketRef.current?.emit('player:tag', { targetId }), []);

  return { createMatch, joinMatch, leaveMatch, startMatch, updatePlayerPosition, updatePlayerPaint, setPose, voteMap, sendChat, tagPlayer };
}
