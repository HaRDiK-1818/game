import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Player } from '@shared/types';

interface Props { player: Player; isLocalPlayer: boolean; }

const POSES: Record<string, { spine: number; arms: number }> = {
  standing: { spine: 0, arms: 0 },
  leaning: { spine: -0.2, arms: 0.3 },
  crouching: { spine: -0.5, arms: 0.4 },
  sitting: { spine: -0.7, arms: 0.5 },
  handsUp: { spine: 0, arms: 1.5 },
  armsCrossed: { spine: 0, arms: 0.8 },
  lookingSideways: { spine: 0, arms: 0 },
  againstWall: { spine: -0.1, arms: 0.2 },
  corner: { spine: 0.1, arms: 0.3 },
};

export default function PlayerCharacter({ player, isLocalPlayer }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(player.position.x, player.position.y, player.position.z));
  const currentPos = useRef(new THREE.Vector3(player.position.x, player.position.y, player.position.z));

  useMemo(() => targetPos.current.set(player.position.x, player.position.y, player.position.z), [player.position]);

  useFrame(() => {
    if (!groupRef.current) return;
    currentPos.current.lerp(targetPos.current, 0.15);
    groupRef.current.position.copy(currentPos.current);
  });

  const colors = useMemo(() => {
    const c: Record<string, string> = {};
    for (const [k, v] of Object.entries(player.paintData.bodyRegions)) c[k] = v.color;
    return c;
  }, [player.paintData]);

  const pose = POSES[player.pose] || POSES.standing;

  if (isLocalPlayer) return null; // First person - don't render local player

  return (
    <group ref={groupRef}>
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color={colors.head || '#ffffff'} />
      </mesh>
      <mesh position={[0, 1.1, 0]} rotation={[pose.spine, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.25]} />
        <meshStandardMaterial color={colors.torso || '#ffffff'} />
      </mesh>
      <group position={[-0.35, 1.1, 0]} rotation={[0, 0, pose.arms]}>
        <mesh position={[-0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.15, 0.5, 0.15]} />
          <meshStandardMaterial color={colors.leftArm || '#ffffff'} />
        </mesh>
      </group>
      <group position={[0.35, 1.1, 0]} rotation={[0, 0, -pose.arms]}>
        <mesh position={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.15, 0.5, 0.15]} />
          <meshStandardMaterial color={colors.rightArm || '#ffffff'} />
        </mesh>
      </group>
      <group position={[-0.15, 0.55, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.15, 0.5, 0.15]} />
          <meshStandardMaterial color={colors.leftLeg || '#ffffff'} />
        </mesh>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.12, 0.2, 0.2]} />
          <meshStandardMaterial color={colors.leftFoot || '#ffffff'} />
        </mesh>
      </group>
      <group position={[0.15, 0.55, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.15, 0.5, 0.15]} />
          <meshStandardMaterial color={colors.rightLeg || '#ffffff'} />
        </mesh>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.12, 0.2, 0.2]} />
          <meshStandardMaterial color={colors.rightFoot || '#ffffff'} />
        </mesh>
      </group>
      {/* Name tag */}
      <mesh position={[0, 2.2, 0]}>
        <planeGeometry args={[1, 0.2]} />
        <meshBasicMaterial color={player.team === 'hider' ? '#10b981' : '#ef4444'} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
