import GameCanvas from './components/GameCanvas';
import TouchControls from './components/TouchControls';
import { useState, useEffect, useRef, useCallback } from 'react';

export default function App() {
  const [score, setScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [showLevelComplete, setShowLevelComplete] = useState(false);

  // Joystick State (Shared via Ref for performance)
  const joystickRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Load Google Font
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  const handleJoystickMove = (data) => {
    joystickRef.current = data;
  };

  const isChangingLevel = useRef(false);

  const handleNextLevel = () => {
    if (isChangingLevel.current) return;
    isChangingLevel.current = true;

    setCurrentLevel(l => l + 1);

    // Unlock after 4 seconds (overlay is 3s + buffer)
    setTimeout(() => {
      isChangingLevel.current = false;
    }, 4000);
  };

  const handleSetShowLevelComplete = useCallback((show) => {
    setShowLevelComplete(show);
  }, [setShowLevelComplete]);

  return (
    <div className="game-container">
      <GameCanvas
        onScoreUpdate={(points) => setScore(s => s + points)}
        currentLevel={currentLevel}
        setCurrentLevel={handleNextLevel} // Pass the safe function
        onLevelComplete={handleSetShowLevelComplete}
        joystickRef={joystickRef}
      />

      {/* HUD */}
      <div className="hud">
        <div className="score-board">
          <div className="score-label">SCORE</div>
          <div className="score-value">{score.toLocaleString()}</div>
        </div>

        <div className="controls-hint">
          <div className="key-row">
            <div className="key">↑</div>
          </div>
          <div className="key-row">
            <div className="key">←</div>
            <div className="key">↓</div>
            <div className="key">→</div>
          </div>
          <div className="hint-text">Arrow Keys / WASD to Roll</div>
        </div>

        <div className="level-info">
          <div className="level-label">LEVEL {currentLevel}</div>
          <div className="objective-text">
            {currentLevel === 1 && "Find the Ancient Ruins"}
            {currentLevel === 2 && "Locate the Hidden Oasis"}
            {currentLevel === 3 && "Reach the Millennium Falcon"}
            {currentLevel > 3 && "Free Roam"}
          </div>
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="mobile-controls">
        <TouchControls onMove={handleJoystickMove} />
      </div>

      {/* Level Complete Overlay */}
      {showLevelComplete && (
        <div className="level-complete-overlay">
          <div className="level-complete-text">LEVEL COMPLETED!</div>
          <div className="level-complete-sub">Approaching Next Sector...</div>
        </div>
      )}
    </div>
  );
}
