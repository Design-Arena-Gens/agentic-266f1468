import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { Shadow as ShadowType, Enemy } from '../types/game';
import { useGameStore } from '../store/gameStore';

interface ShadowProps {
  shadow: ShadowType;
  enemies: Enemy[];
  onAttackEnemy: (shadowId: string, enemyId: string, damage: number) => void;
}

export function Shadow({ shadow, enemies, onAttackEnemy }: ShadowProps) {
  const meshRef = useRef<Mesh>(null);
  const player = useGameStore((state) => state.player);
  const isPaused = useGameStore((state) => state.isPaused);
  
  const attackCooldown = useRef(0);
  const attackRange = 2;
  const followRange = 3;
  const moveSpeed = 4;

  useFrame((_state, delta) => {
    if (!meshRef.current || isPaused || !shadow.isActive) return;

    const shadowPos = new Vector3(...shadow.position);
    const playerPos = new Vector3(...player.position);

    let nearestEnemy: Enemy | undefined = undefined;
    let nearestDistance = Infinity;

    enemies.forEach(enemy => {
      if (enemy.health > 0) {
        const enemyPos = new Vector3(...enemy.position);
        const dist = shadowPos.distanceTo(enemyPos);
        if (dist < nearestDistance && dist < 20) {
          nearestDistance = dist;
          nearestEnemy = enemy;
        }
      }
    });

    if (nearestEnemy !== undefined && nearestDistance < 15) {
      const targetEnemy: Enemy = nearestEnemy;
      const enemyPos = new Vector3(...targetEnemy.position);
      const direction = new Vector3()
        .subVectors(enemyPos, shadowPos)
        .normalize();

      if (nearestDistance > attackRange) {
        shadowPos.add(direction.multiplyScalar(moveSpeed * delta));
        meshRef.current.position.copy(shadowPos);
        
        const rotation = Math.atan2(direction.x, direction.z);
        meshRef.current.rotation.y = rotation;
      } else {
        attackCooldown.current -= delta;
        if (attackCooldown.current <= 0) {
          onAttackEnemy(shadow.id, targetEnemy.id, shadow.attack);
          attackCooldown.current = 1.5;
        }
      }
    } else {
      const distanceToPlayer = shadowPos.distanceTo(playerPos);
      if (distanceToPlayer > followRange) {
        const direction = new Vector3()
          .subVectors(playerPos, shadowPos)
          .normalize();
        
        shadowPos.add(direction.multiplyScalar(moveSpeed * delta));
        meshRef.current.position.copy(shadowPos);
        
        const rotation = Math.atan2(direction.x, direction.z);
        meshRef.current.rotation.y = rotation;
      }
    }
  });

  const getColor = () => {
    switch (shadow.type) {
      case 'soldier': return '#1a1a2a';
      case 'knight': return '#2a2a3a';
      case 'mage': return '#2a1a3a';
      case 'elite': return '#3a2a4a';
      case 'commander': return '#4a2a5a';
      default: return '#1a1a1a';
    }
  };

  const getSize = () => {
    switch (shadow.type) {
      case 'commander': return 1.3;
      case 'elite': return 1.2;
      case 'knight': return 1.1;
      default: return 0.9;
    }
  };

  const size = getSize();

  if (!shadow.isActive) return null;

  return (
    <group position={shadow.position}>
      <mesh ref={meshRef} castShadow>
        <capsuleGeometry args={[size * 0.4, size * 1.2, 8, 16]} />
        <meshStandardMaterial 
          color={getColor()} 
          metalness={0.5} 
          roughness={0.3}
          transparent
          opacity={0.8}
          emissive="#8800ff"
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh position={[0, size * 0.9, 0]} castShadow>
        <sphereGeometry args={[size * 0.3, 16, 16]} />
        <meshStandardMaterial 
          color={getColor()} 
          transparent
          opacity={0.8}
          emissive="#8800ff"
          emissiveIntensity={0.2}
        />
      </mesh>

      <mesh position={[0.1, size * 0.9, 0.25]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#8800ff" emissive="#8800ff" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.1, size * 0.9, 0.25]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#8800ff" emissive="#8800ff" emissiveIntensity={1} />
      </mesh>

      <mesh position={[0, size * 1.5, 0]}>
        <boxGeometry args={[0.8, 0.08, 0.08]} />
        <meshBasicMaterial color="#8800ff" />
      </mesh>
      <mesh position={[0, size * 1.5, 0]} scale={[shadow.health / shadow.maxHealth, 1, 1]}>
        <boxGeometry args={[0.8, 0.08, 0.08]} />
        <meshBasicMaterial color="#aa00ff" />
      </mesh>

      <pointLight 
        position={[0, size * 1, 0]} 
        intensity={0.3} 
        color="#8800ff" 
        distance={2} 
      />

      {shadow.type === 'commander' && (
        <mesh position={[0, size * 1.5, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.4, 0.05, 8, 16]} />
          <meshStandardMaterial 
            color="#ff00ff" 
            emissive="#ff00ff" 
            emissiveIntensity={0.5}
          />
        </mesh>
      )}
    </group>
  );
}
