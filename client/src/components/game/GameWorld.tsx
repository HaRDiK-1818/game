import { useMemo } from 'react';
import type { MapType } from '@shared/types';

const MAP_CONFIG: Record<MapType, { ground: string; walls: string[]; props: string[]; fog: string }> = {
  office: { ground: '#4a4a5a', walls: ['#f5f5f5', '#e0e0e0'], props: ['#8b4513', '#654321', '#2e4a2e'], fog: '#1a1a2e' },
  warehouse: { ground: '#3a3a3a', walls: ['#555555', '#666666'], props: ['#cc6600', '#884422', '#555500'], fog: '#151510' },
  museum: { ground: '#d4d4d4', walls: ['#ffffff', '#f8f8f8'], props: ['#1a1a1a', '#c9a227', '#8b0000'], fog: '#e0e0e0' },
  mall: { ground: '#c0c0c0', walls: ['#ffffff', '#ffe4e1'], props: ['#ff6347', '#daa520', '#228b22'], fog: '#d0d0d0' },
  school: { ground: '#e8e0d0', walls: ['#faf0e6', '#f5f5dc'], props: ['#2e8b57', '#8b4513', '#191970'], fog: '#c8c8c0' },
  subway: { ground: '#2a2a2a', walls: ['#404040', '#505050'], props: ['#ffd700', '#ff4500', '#008000'], fog: '#101010' },
  japanese_street: { ground: '#5a5a5a', walls: ['#ffffff', '#fce4ec'], props: ['#d32f2f', '#388e3c', '#1976d2'], fog: '#151520' },
  factory: { ground: '#3a3632', walls: ['#4a4a4a', '#5a5a5a'], props: ['#8b4513', '#556b2f', '#a0522d'], fog: '#151510' },
  hotel: { ground: '#b8a88a', walls: ['#ffefd5', '#fffff0'], props: ['#800020', '#c9a227', '#2f4f4f'], fog: '#d0c8b8' },
  castle: { ground: '#4a5568', walls: ['#696969', '#808080'], props: ['#8b0000', '#daa520', '#2e4a2e'], fog: '#101018' },
};

interface Props { mapType: MapType; }

export default function GameWorld({ mapType }: Props) {
  const config = MAP_CONFIG[mapType];
  const { walls, props, groundSize } = useMemo(() => generateMap(config, mapType), [config, mapType]);

  return (
    <>
      <fog attach="fog" args={[config.fog, 30, 80]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[groundSize, groundSize]} />
        <meshStandardMaterial color={config.ground} roughness={0.9} />
      </mesh>
      {walls.map((w, i) => (
        <mesh key={`w-${i}`} position={w.position} rotation={w.rotation} castShadow receiveShadow>
          <boxGeometry args={w.size} />
          <meshStandardMaterial color={w.color} roughness={0.7} metalness={0.1} />
        </mesh>
      ))}
      {props.map((p, i) => (
        <mesh key={`p-${i}`} position={p.position} rotation={p.rotation} castShadow receiveShadow>
          {p.type === 'box' && <boxGeometry args={p.size as [number, number, number]} />}
          {p.type === 'cylinder' && <cylinderGeometry args={[p.size[0] / 2, p.size[0] / 2, p.size[1], 16]} />}
          <meshStandardMaterial color={p.color} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
    </>
  );
}

type Wall = { position: [number, number, number]; rotation: [number, number, number]; size: [number, number, number]; color: string };
type Prop = { position: [number, number, number]; rotation: [number, number, number]; size: [number, number, number]; color: string; type: 'box' | 'cylinder' };

function generateMap(config: typeof MAP_CONFIG[MapType], _mapType: MapType): { walls: Wall[]; props: Prop[]; groundSize: number } {
  const walls: Wall[] = [];
  const props: Prop[] = [];
  const groundSize = 100;

  // Outer walls
  walls.push(
    { position: [0, 5, -50], rotation: [0, 0, 0], size: [100, 10, 1], color: config.walls[0] },
    { position: [0, 5, 50], rotation: [0, 0, 0], size: [100, 10, 1], color: config.walls[0] },
    { position: [-50, 5, 0], rotation: [0, 0, 0], size: [1, 10, 100], color: config.walls[1] },
    { position: [50, 5, 0], rotation: [0, 0, 0], size: [1, 10, 100], color: config.walls[1] }
  );

  // Props
  for (let i = 0; i < 20; i++) {
    const x = (Math.random() - 0.5) * 80;
    const z = (Math.random() - 0.5) * 80;
    const w = 2 + Math.random() * 6;
    const h = 1 + Math.random() * 4;
    const d = 2 + Math.random() * 4;
    props.push({
      position: [x, h / 2, z],
      rotation: [0, Math.random() * Math.PI * 2, 0],
      size: [w, h, d],
      color: config.props[Math.floor(Math.random() * config.props.length)],
      type: Math.random() > 0.7 ? 'cylinder' : 'box',
    });
  }

  // Interior walls
  for (let i = 0; i < 8; i++) {
    const x = (Math.random() - 0.5) * 70;
    const z = (Math.random() - 0.5) * 70;
    const len = 5 + Math.random() * 15;
    const height = 3 + Math.random() * 4;
    const horiz = Math.random() > 0.5;
    walls.push({
      position: [x, height / 2, z],
      rotation: [0, horiz ? 0 : Math.PI / 2, 0],
      size: [len, height, 0.3],
      color: config.walls[Math.floor(Math.random() * config.walls.length)],
    });
  }

  return { walls, props, groundSize };
}
