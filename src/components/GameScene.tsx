import { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Player } from './Player';
import { Enemy } from './Enemy';
import { Shadow } from './Shadow';
import { Dungeon } from './Dungeon';
import { useGameStore } from '../store/gameStore';
import { Enemy as EnemyType, Shadow as ShadowType, Item } from '../types/game';

export function GameScene() {
  const player = useGameStore((state) => state.player);
  const takeDamage = useGameStore((state) => state.takeDamage);
  const gainExperience = useGameStore((state) => state.gainExperience);
  const addShadow = useGameStore((state) => state.addShadow);
  const addItem = useGameStore((state) => state.addItem);

  const [enemies, setEnemies] = useState<EnemyType[]>([]);
  const [waveNumber, setWaveNumber] = useState(1);

  const spawnEnemies = useCallback((wave: number) => {
    const newEnemies: EnemyType[] = [];
    const enemyCount = 3 + wave * 2;
    const isBossWave = wave % 5 === 0;

    for (let i = 0; i < enemyCount; i++) {
      const angle = (Math.PI * 2 * i) / enemyCount;
      const distance = 15 + Math.random() * 10;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;

      const enemyTypes: EnemyType['type'][] = ['goblin', 'orc', 'spider', 'golem'];
      const randomType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

      newEnemies.push({
        id: `enemy-${wave}-${i}`,
        name: `${randomType.charAt(0).toUpperCase() + randomType.slice(1)} ${i + 1}`,
        level: wave,
        health: 50 + wave * 20,
        maxHealth: 50 + wave * 20,
        attack: 10 + wave * 5,
        defense: 5 + wave * 2,
        position: [x, 0, z],
        rotation: 0,
        type: randomType,
        isBoss: false,
        lootTable: [],
        experienceReward: 20 + wave * 10,
        aiState: 'idle'
      });
    }

    if (isBossWave) {
      newEnemies.push({
        id: `boss-${wave}`,
        name: `Boss - Wave ${wave}`,
        level: wave * 2,
        health: 200 + wave * 100,
        maxHealth: 200 + wave * 100,
        attack: 20 + wave * 10,
        defense: 10 + wave * 5,
        position: [0, 0, -20],
        rotation: 0,
        type: 'boss',
        isBoss: true,
        lootTable: [],
        experienceReward: 100 + wave * 50,
        aiState: 'idle',
        attackPattern: {
          phase: 1,
          attacks: [
            { name: 'Slam', damage: 30, range: 3, cooldown: 2, animation: 'slam' },
            { name: 'Charge', damage: 40, range: 10, cooldown: 5, animation: 'charge' }
          ],
          currentAttackIndex: 0
        }
      });
    }

    setEnemies(newEnemies);
  }, []);

  useEffect(() => {
    spawnEnemies(waveNumber);
  }, [waveNumber, spawnEnemies]);

  useEffect(() => {
    if (enemies.length > 0 && enemies.every(e => e.health <= 0)) {
      setTimeout(() => {
        setWaveNumber(prev => prev + 1);
      }, 2000);
    }
  }, [enemies]);

  const handleEnemyAttack = useCallback((_enemy: EnemyType, damage: number) => {
    takeDamage(damage);
  }, [takeDamage]);

  const handleEnemyDeath = useCallback((enemy: EnemyType) => {
    gainExperience(enemy.experienceReward);

    if (Math.random() < 0.3) {
      const lootItem: Item = {
        id: `loot-${Date.now()}-${Math.random()}`,
        name: `${enemy.type} Drop`,
        type: 'consumable',
        rarity: Math.random() < 0.1 ? 'rare' : Math.random() < 0.3 ? 'uncommon' : 'common',
        stats: { health: 20 },
        description: `Dropped by ${enemy.name}`
      };
      addItem(lootItem);
    }

    if (Math.random() < 0.2 && player.shadows.length < 10) {
      const shadowTypes: ShadowType['type'][] = ['soldier', 'knight', 'mage', 'elite'];
      const randomShadowType = shadowTypes[Math.floor(Math.random() * shadowTypes.length)];
      
      const newShadow: ShadowType = {
        id: `shadow-${Date.now()}-${Math.random()}`,
        name: `Shadow ${randomShadowType}`,
        level: enemy.level,
        health: 30 + enemy.level * 10,
        maxHealth: 30 + enemy.level * 10,
        attack: 10 + enemy.level * 3,
        defense: 5 + enemy.level * 2,
        position: [...enemy.position] as [number, number, number],
        type: randomShadowType,
        isActive: true
      };
      addShadow(newShadow);
    }
  }, [gainExperience, addItem, addShadow, player.shadows.length]);

  const handleShadowAttackEnemy = useCallback((_shadowId: string, enemyId: string, damage: number) => {
    setEnemies(prev => prev.map(enemy => 
      enemy.id === enemyId 
        ? { ...enemy, health: Math.max(0, enemy.health - damage) }
        : enemy
    ));
  }, []);

  const handlePlayerAttack = useCallback(() => {
    const attackRange = 3;
    const playerPos = player.position;

    setEnemies(prev => prev.map(enemy => {
      const dx = enemy.position[0] - playerPos[0];
      const dz = enemy.position[2] - playerPos[2];
      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance <= attackRange && enemy.health > 0) {
        const damage = player.strength + (player.equipment.weapon?.stats.attack || 0);
        return { ...enemy, health: Math.max(0, enemy.health - damage) };
      }
      return enemy;
    }));
  }, [player.position, player.strength, player.equipment.weapon]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === ' ') {
        handlePlayerAttack();
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [handlePlayerAttack]);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 8, 10], fov: 60 }}
      style={{ width: '100vw', height: '100vh' }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true;
      }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <pointLight position={[0, 10, 0]} intensity={0.8} color="#8800ff" />
      <hemisphereLight intensity={0.3} groundColor="#222222" />

      <Dungeon size={50} />
      <Player />

      {enemies.filter(e => e.health > 0).map(enemy => (
        <Enemy
          key={enemy.id}
          enemy={enemy}
          onDeath={handleEnemyDeath}
          onAttack={handleEnemyAttack}
        />
      ))}

      {player.shadows.map(shadow => (
        <Shadow
          key={shadow.id}
          shadow={shadow}
          enemies={enemies.filter(e => e.health > 0)}
          onAttackEnemy={handleShadowAttackEnemy}
        />
      ))}
    </Canvas>
  );
}
