import { useEffect } from 'react';
import { GameScene } from './components/GameScene';
import { UI } from './components/UI';
import { useGameStore } from './store/gameStore';

function App() {
  const toggleInventory = useGameStore((state) => state.toggleInventory);
  const togglePause = useGameStore((state) => state.togglePause);
  const updateGameTime = useGameStore((state) => state.updateGameTime);
  const isPaused = useGameStore((state) => state.isPaused);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'i' || e.key === 'I') {
        toggleInventory();
      }
      if (e.key === 'Escape') {
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleInventory, togglePause]);

  useEffect(() => {
    let lastTime = Date.now();
    
    const gameLoop = () => {
      const currentTime = Date.now();
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (!isPaused) {
        updateGameTime(delta);
      }

      requestAnimationFrame(gameLoop);
    };

    const animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, [updateGameTime, isPaused]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      <GameScene />
      <UI />
    </div>
  );
}

export default App;
