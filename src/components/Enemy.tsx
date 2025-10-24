import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { Enemy as EnemyType } from '../types/game';
import { useGameStore } from '../store/gameStore';

interface EnemyProps {
  enemy: EnemyType;
  onDeath: (enemy: EnemyType) => void;
  onAttack: (enemy: EnemyType, damage: number) => void;
}

export function Enemy({ enemy, onDeath, onAttack }: EnemyProps) {
  const meshRef = useRef<Mesh>(null);
  const player = useGameStore((state) => state.player);
  const isPaused = useGameStore((state) => state.isPaused);
  
  const attackCooldown = useRef(0);
  const attackRange = 2;
  const chaseRange = 15;
  const moveSpeed = enemy.isBoss ? 2 : 3;

  useFrame((_state, delta) => {
    if (!meshRef.current || isPaused || enemy.health <= 0) return;

    const enemyPos = new Vector3(...enemy.position);
    const playerPos = new Vector3(...player.position);
    const distance = enemyPos.distanceTo(playerPos);

    if (distance < chaseRange) {
      const direction = new Vector3()
        .subVectors(playerPos, enemyPos)
        .normalize();

      if (distance > attackRange) {
        enemyPos.add(direction.multiplyScalar(moveSpeed * delta));
        meshRef.current.position.copy(enemyPos);
        
        const rotation = Math.atan2(direction.x, direction.z);
        meshRef.current.rotation.y = rotation;
      } else {
        attackCooldown.current -= delta;
        if (attackCooldown.current <= 0) {
          onAttack(enemy, enemy.attack);
          attackCooldown.current = enemy.isBoss ? 1.5 : 2;
        }
      }
    }
  });

  useEffect(() => {
    if (enemy.health <= 0) {
      onDeath(enemy);
    }
  }, [enemy.health, enemy, onDeath]);

  const getColor = () => {
    switch (enemy.type) {
      case 'goblin': return '#4a7c4a';
      case 'orc': return '#7c4a4a';
      case 'spider': return '#2a2a2a';
      case 'golem': return '#8a8a6a';
      case 'demon': return '#7a2a2a';
      case 'dragon': return '#aa2a2a';
      case 'boss': return '#ff0000';
      default: return '#4a4a4a';
    }
  };

  const getSize = () => enemy.isBoss ? 2 : 1;
  const size = getSize();

  return (
    <group position={enemy.position}>
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[size * 0.8, size * 1.5, size * 0.8]} />
        <meshStandardMaterial 
          color={getColor()} 
          metalness={0.2} 
          roughness={0.8}
          emissive={enemy.isBoss ? '#ff0000' : '#000000'}
          emissiveIntensity={enemy.isBoss ? 0.3 : 0}
        />
      </mesh>

      <mesh position={[0, size * 0.9, 0]} castShadow>
        <sphereGeometry args={[size * 0.35, 16, 16]} />
        <meshStandardMaterial color={getColor()} />
      </mesh>

      <mesh position={[size * 0.15, size * 0.9, size * 0.3]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-size * 0.15, size * 0.9, size * 0.3]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>

      <mesh position={[0, size * 2, 0]}>
        <boxGeometry args={[1, 0.1, 0.1]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
      <mesh position={[0, size * 2, 0]} scale={[enemy.health / enemy.maxHealth, 1, 1]}>
        <boxGeometry args={[1, 0.1, 0.1]} />
        <meshBasicMaterial color="#00ff00" />
      </mesh>

      {enemy.isBoss && (
        <pointLight 
          position={[0, size * 1.5, 0]} 
          intensity={1} 
          color="#ff0000" 
          distance={5} 
        />
      )}
    </group>
  );
}
