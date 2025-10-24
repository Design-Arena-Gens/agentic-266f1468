import { useMemo } from 'react';

interface DungeonProps {
  size?: number;
}

export function Dungeon({ size = 50 }: DungeonProps) {
  const walls = useMemo(() => {
    const wallData = [];
    const wallHeight = 5;
    const wallThickness = 1;

    for (let i = -size / 2; i <= size / 2; i += 5) {
      wallData.push({
        position: [i, wallHeight / 2, -size / 2] as [number, number, number],
        args: [5, wallHeight, wallThickness] as [number, number, number]
      });
      wallData.push({
        position: [i, wallHeight / 2, size / 2] as [number, number, number],
        args: [5, wallHeight, wallThickness] as [number, number, number]
      });
    }

    for (let i = -size / 2; i <= size / 2; i += 5) {
      wallData.push({
        position: [-size / 2, wallHeight / 2, i] as [number, number, number],
        args: [wallThickness, wallHeight, 5] as [number, number, number]
      });
      wallData.push({
        position: [size / 2, wallHeight / 2, i] as [number, number, number],
        args: [wallThickness, wallHeight, 5] as [number, number, number]
      });
    }

    return wallData;
  }, [size]);

  const pillars = useMemo(() => {
    const pillarData = [];
    const spacing = 10;
    
    for (let x = -size / 2 + spacing; x < size / 2; x += spacing) {
      for (let z = -size / 2 + spacing; z < size / 2; z += spacing) {
        if (Math.abs(x) > 5 || Math.abs(z) > 5) {
          pillarData.push({
            position: [x, 2.5, z] as [number, number, number]
          });
        }
      }
    }
    
    return pillarData;
  }, [size]);

  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial 
          color="#3a3a3a" 
          metalness={0.2} 
          roughness={0.8}
        />
      </mesh>

      {walls.map((wall, index) => (
        <mesh 
          key={`wall-${index}`} 
          position={wall.position} 
          castShadow 
          receiveShadow
        >
          <boxGeometry args={wall.args} />
          <meshStandardMaterial 
            color="#4a4a4a" 
            metalness={0.3} 
            roughness={0.7}
          />
        </mesh>
      ))}

      {pillars.map((pillar, index) => (
        <group key={`pillar-${index}`} position={pillar.position}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.6, 5, 8]} />
            <meshStandardMaterial 
              color="#3a3a3a" 
              metalness={0.3} 
              roughness={0.7}
            />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.6, 0.4, 8]} />
            <meshStandardMaterial 
              color="#4a4a4a" 
              metalness={0.3} 
              roughness={0.7}
            />
          </mesh>
          <pointLight 
            position={[0, 3, 0]} 
            intensity={0.3} 
            color="#ff8800" 
            distance={8}
            castShadow
          />
        </group>
      ))}

      <fog attach="fog" args={['#0a0a0a', 10, 40]} />
    </group>
  );
}
