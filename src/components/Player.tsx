import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { useGameStore } from '../store/gameStore';

export function Player() {
  const meshRef = useRef<Mesh>(null);
  const player = useGameStore((state) => state.player);
  const updatePlayer = useGameStore((state) => state.updatePlayer);
  const isPaused = useGameStore((state) => state.isPaused);

  const velocity = useRef(new Vector3());
  const moveSpeed = 5;
  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current || isPaused) return;

    velocity.current.set(0, 0, 0);

    if (keys.current['w'] || keys.current['arrowup']) {
      velocity.current.z -= 1;
    }
    if (keys.current['s'] || keys.current['arrowdown']) {
      velocity.current.z += 1;
    }
    if (keys.current['a'] || keys.current['arrowleft']) {
      velocity.current.x -= 1;
    }
    if (keys.current['d'] || keys.current['arrowright']) {
      velocity.current.x += 1;
    }

    if (velocity.current.length() > 0) {
      velocity.current.normalize().multiplyScalar(moveSpeed * delta);
      meshRef.current.position.add(velocity.current);

      const newRotation = Math.atan2(velocity.current.x, velocity.current.z);
      meshRef.current.rotation.y = newRotation;

      updatePlayer({
        position: [
          meshRef.current.position.x,
          meshRef.current.position.y,
          meshRef.current.position.z
        ],
        rotation: newRotation
      });
    }

    state.camera.position.x = meshRef.current.position.x;
    state.camera.position.z = meshRef.current.position.z + 10;
    state.camera.position.y = meshRef.current.position.y + 8;
    state.camera.lookAt(meshRef.current.position);
  });

  return (
    <group position={player.position}>
      <mesh ref={meshRef} castShadow>
        <capsuleGeometry args={[0.5, 1.5, 8, 16]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.7} />
      </mesh>
      
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      <mesh position={[0.3, 0.8, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[-0.3, 0.8, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>

      <mesh position={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      <mesh position={[0, 1.2, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.15, 0.4, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.5} />
      </mesh>

      <pointLight position={[0, 1.5, 0]} intensity={0.5} color="#8800ff" distance={3} />
    </group>
  );
}
