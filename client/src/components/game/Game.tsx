import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useNavigate, useParams } from 'react-router-dom';
import { Environment, Stars } from '@react-three/drei';
import { useGameStore } from '../../stores/gameStore';
import { useSocket } from '../../hooks/useSocket';
import GameWorld from './GameWorld';
import PlayerCharacter from './PlayerCharacter';
import PlayerControls from './PlayerControls';
import GameHUD from './GameHUD';

export default function Game() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { match, localPlayerId } = useGameStore();
  useSocket();

  useEffect(() => { if (!match && matchId) navigate('/lobby'); }, [match, matchId, navigate]);

  if (!match) return <div className="w-full h-full flex items-center justify-center text-white text-xl">Connecting...</div>;

  return (
    <div className="relative w-full h-full">
      <Canvas shadows camera={{ fov: 60, near: 0.1, far: 1000, position: [0, 5, 10] }} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[50, 50, 50]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />
          <pointLight position={[0, 10, 0]} intensity={0.5} color="#88ccff" />
          <Stars radius={300} depth={60} count={1000} factor={4} fade speed={0.5} />
          <Environment preset="city" background={false} />
          <GameWorld mapType={match.map} />
          {match.players.map(p => <PlayerCharacter key={p.id} player={p} isLocalPlayer={p.id === localPlayerId} />)}
          <PlayerControls />
        </Suspense>
      </Canvas>
      <GameHUD />
    </div>
  );
}
