import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';
import { useSocket } from '../../hooks/useSocket';

export default function PlayerControls() {
  const { camera } = useThree();
  const { match, phase, localPlayerId, currentTeam } = useGameStore();
  const { updatePlayerPosition } = useSocket();

  const movement = useRef({ forward: false, backward: false, left: false, right: false, run: false });
  const position = useRef(new THREE.Vector3());
  const rotation = useRef(new THREE.Euler());
  const lastSent = useRef(new THREE.Vector3());

  const player = match?.players.find(p => p.id === localPlayerId);

  useEffect(() => {
    if (player) {
      position.current.set(player.position.x, player.position.y, player.position.z);
      camera.position.set(player.position.x, player.position.y + 1.7, player.position.z);
    }
  }, [player, camera]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') movement.current.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') movement.current.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') movement.current.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') movement.current.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') movement.current.run = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') movement.current.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') movement.current.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') movement.current.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') movement.current.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') movement.current.run = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === document.body) {
        rotation.current.y -= e.movementX * 0.002;
        rotation.current.x -= e.movementY * 0.002;
        rotation.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.current.x));
      }
    };
    const onClick = () => { if (document.pointerLockElement !== document.body) document.body.requestPointerLock(); };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('click', onClick);
    };
  }, []);

  useFrame((_, delta) => {
    if (phase === 'lobby' || phase === 'results') return;
    if (phase === 'preparation' && currentTeam === 'seeker') return;
    if (phase === 'searching' && currentTeam === 'hider') return;

    const speed = movement.current.run ? 8 : 4;
    const fwd = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, rotation.current.y, 0));
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, rotation.current.y, 0));
    const move = new THREE.Vector3();

    if (movement.current.forward) move.add(fwd);
    if (movement.current.backward) move.sub(fwd);
    if (movement.current.left) move.sub(right);
    if (movement.current.right) move.add(right);

    if (move.length() > 0) {
      move.normalize().multiplyScalar(speed * delta);
      position.current.add(move);
    }

    camera.position.set(position.current.x, position.current.y + 1.7, position.current.z);
    camera.rotation.set(rotation.current.x, rotation.current.y, 0);

    if (position.current.distanceTo(lastSent.current) > 0.1) {
      updatePlayerPosition({ x: position.current.x, y: position.current.y, z: position.current.z }, { x: rotation.current.x, y: rotation.current.y, z: 0 });
      lastSent.current.copy(position.current);
    }
  });

  return null;
}
