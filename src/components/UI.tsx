import { useGameStore } from '../store/gameStore';

export function UI() {
  const player = useGameStore((state) => state.player);
  const showInventory = useGameStore((state) => state.showInventory);
  const toggleInventory = useGameStore((state) => state.toggleInventory);
  const isPaused = useGameStore((state) => state.isPaused);
  const togglePause = useGameStore((state) => state.togglePause);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#9d9d9d';
      case 'uncommon': return '#1eff00';
      case 'rare': return '#0070dd';
      case 'epic': return '#a335ee';
      case 'legendary': return '#ff8000';
      case 'mythic': return '#e6cc80';
      default: return '#ffffff';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '15px',
        borderRadius: '8px',
        minWidth: '250px',
        border: '2px solid #8800ff'
      }}>
        <h2 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#8800ff' }}>
          {player.name}
        </h2>
        <div style={{ marginBottom: '8px' }}>
          <div style={{ fontSize: '12px', marginBottom: '3px' }}>Level {player.level}</div>
          <div style={{ background: '#333', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              background: 'linear-gradient(90deg, #00ff00, #00aa00)',
              height: '100%',
              width: `${(player.experience / player.experienceToNextLevel) * 100}%`,
              transition: 'width 0.3s'
            }} />
          </div>
          <div style={{ fontSize: '10px', marginTop: '2px' }}>
            {player.experience} / {player.experienceToNextLevel} XP
          </div>
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <div style={{ fontSize: '12px', marginBottom: '3px' }}>
            HP: {player.health} / {player.maxHealth}
          </div>
          <div style={{ background: '#333', height: '12px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              background: 'linear-gradient(90deg, #ff0000, #aa0000)',
              height: '100%',
              width: `${(player.health / player.maxHealth) * 100}%`,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>

        <div style={{ marginBottom: '8px' }}>
          <div style={{ fontSize: '12px', marginBottom: '3px' }}>
            MP: {player.mana} / {player.maxMana}
          </div>
          <div style={{ background: '#333', height: '12px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              background: 'linear-gradient(90deg, #0088ff, #0055aa)',
              height: '100%',
              width: `${(player.mana / player.maxMana) * 100}%`,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '5px',
          fontSize: '11px',
          marginTop: '10px'
        }}>
          <div>STR: {player.strength}</div>
          <div>AGI: {player.agility}</div>
          <div>INT: {player.intelligence}</div>
          <div>VIT: {player.vitality}</div>
        </div>
      </div>

      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '10px'
      }}>
        {player.skills.map((skill, index) => (
          <div
            key={skill.id}
            style={{
              background: skill.currentCooldown > 0 
                ? 'rgba(50, 50, 50, 0.8)' 
                : 'rgba(0, 0, 0, 0.8)',
              border: '2px solid #8800ff',
              borderRadius: '8px',
              padding: '10px',
              width: '60px',
              height: '60px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              pointerEvents: 'auto',
              cursor: skill.currentCooldown > 0 ? 'not-allowed' : 'pointer'
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '5px' }}>
              {index === 0 ? '⚔️' : index === 1 ? '👻' : '💨'}
            </div>
            <div style={{ fontSize: '10px' }}>{index + 1}</div>
            {skill.currentCooldown > 0 && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}>
                {skill.currentCooldown.toFixed(1)}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '15px',
        borderRadius: '8px',
        border: '2px solid #8800ff'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#8800ff' }}>
          Shadows ({player.shadows.filter(s => s.isActive).length}/{player.shadows.length})
        </h3>
        {player.shadows.length === 0 ? (
          <div style={{ fontSize: '12px', color: '#888' }}>No shadows summoned</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {player.shadows.map(shadow => (
              <div
                key={shadow.id}
                style={{
                  fontSize: '11px',
                  padding: '5px',
                  background: shadow.isActive ? 'rgba(136, 0, 255, 0.2)' : 'rgba(50, 50, 50, 0.3)',
                  borderRadius: '4px',
                  border: `1px solid ${shadow.isActive ? '#8800ff' : '#555'}`
                }}
              >
                <div>{shadow.name} (Lv.{shadow.level})</div>
                <div style={{ fontSize: '9px', color: '#aaa' }}>
                  HP: {shadow.health}/{shadow.maxHealth}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '10px',
        borderRadius: '8px',
        fontSize: '12px',
        border: '2px solid #8800ff',
        pointerEvents: 'auto'
      }}>
        <div style={{ marginBottom: '5px' }}>Controls:</div>
        <div style={{ fontSize: '10px', color: '#aaa' }}>
          WASD / Arrows - Move<br />
          1, 2, 3 - Use Skills<br />
          I - Inventory<br />
          ESC - Pause
        </div>
      </div>

      {showInventory && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.95)',
          padding: '20px',
          borderRadius: '12px',
          border: '3px solid #8800ff',
          minWidth: '400px',
          maxWidth: '600px',
          maxHeight: '80vh',
          overflow: 'auto',
          pointerEvents: 'auto'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h2 style={{ margin: 0, color: '#8800ff' }}>Inventory</h2>
            <button
              onClick={toggleInventory}
              style={{
                background: '#8800ff',
                border: 'none',
                color: 'white',
                padding: '5px 15px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Close
            </button>
          </div>
          
          {player.inventory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#888' }}>
              No items in inventory
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: '10px'
            }}>
              {player.inventory.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(50, 50, 50, 0.5)',
                    padding: '10px',
                    borderRadius: '6px',
                    border: `2px solid ${getRarityColor(item.rarity)}`,
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ 
                    fontWeight: 'bold', 
                    marginBottom: '5px',
                    color: getRarityColor(item.rarity)
                  }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '5px' }}>
                    {item.type} - {item.rarity}
                  </div>
                  <div style={{ fontSize: '10px', color: '#ccc' }}>
                    Qty: {quantity}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isPaused && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.95)',
          padding: '40px',
          borderRadius: '12px',
          border: '3px solid #8800ff',
          textAlign: 'center',
          pointerEvents: 'auto'
        }}>
          <h1 style={{ margin: '0 0 20px 0', color: '#8800ff', fontSize: '32px' }}>
            PAUSED
          </h1>
          <button
            onClick={togglePause}
            style={{
              background: '#8800ff',
              border: 'none',
              color: 'white',
              padding: '10px 30px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Resume
          </button>
        </div>
      )}
    </div>
  );
}
