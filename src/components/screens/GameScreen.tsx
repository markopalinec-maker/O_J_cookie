import { useState, useEffect, useRef, useCallback } from 'react';
import {
  GAME_DURATION, CORRECT_RATIO, POINTS_CORRECT, POINTS_WRONG,
  ICON_SIZE, PHASES, WRONG_ICONS, CORRECT_ICON, computeTotalExpectedSpawns,
} from '../../constants/game';

interface FallingIcon {
  id: number;
  type: 'correct' | 'wrong';
  src: string;
  x: number;       // px from left
  y: number;       // px from top
  speed: number;   // px per frame at 60fps
  rotation: number; // degrees, -30 to +30
}

interface Feedback {
  id: number;
  text: string;
  type: 'correct' | 'wrong';
  x: number;
  y: number;
}

interface Props {
  playerName: string;
  onEnd: (score: number, tapsCorrect: number, tapsWrong: number) => void;
}

let _id = 0;
const uid = () => ++_id;

function getPhase(timeLeft: number) {
  return PHASES.find(p => timeLeft <= p.fromSec && timeLeft > p.toSec) ?? PHASES[2];
}

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function GameScreen({ playerName, onEnd }: Props) {
  const [icons, setIcons] = useState<FallingIcon[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  const iconsRef = useRef<FallingIcon[]>([]);
  const scoreRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION);
  const lastSpawnRef = useRef(0);
  const gameActiveRef = useRef(true);
  const endCalledRef = useRef(false);
  const tapsCorrectRef = useRef(0);
  const tapsWrongRef = useRef(0);
  const rafRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const remainingCorrectRef = useRef(0);
  const remainingTotalRef = useRef(0);

  const endGame = useCallback(() => {
    if (endCalledRef.current) return;
    endCalledRef.current = true;
    gameActiveRef.current = false;
    onEnd(scoreRef.current, tapsCorrectRef.current, tapsWrongRef.current);
  }, [onEnd]);

  const spawnIcon = useCallback((now: number) => {
    const containerW = (containerRef.current?.clientWidth ?? window.innerWidth);
    const margin = ICON_SIZE * 0.5;
    const x = rand(margin, containerW - margin - ICON_SIZE);
    const phase = getPhase(timeLeftRef.current);
    const speed = rand(phase.speedMin, phase.speedMax);
    const rotation = rand(-30, 30);

    const remaining = remainingTotalRef.current;
    const isCorrect = remainingCorrectRef.current > 0 &&
      (remaining <= remainingCorrectRef.current || Math.random() < remainingCorrectRef.current / remaining);

    remainingTotalRef.current = Math.max(0, remaining - 1);
    if (isCorrect) remainingCorrectRef.current--;

    const icon: FallingIcon = {
      id: uid(),
      type: isCorrect ? 'correct' : 'wrong',
      src: isCorrect
        ? CORRECT_ICON
        : WRONG_ICONS[Math.floor(Math.random() * WRONG_ICONS.length)],
      x,
      y: -ICON_SIZE,
      speed,
      rotation,
    };

    iconsRef.current = [...iconsRef.current, icon];
    lastSpawnRef.current = now;
  }, []);

  useEffect(() => {
    const containerH = containerRef.current?.clientHeight ?? window.innerHeight;

    // Initialise correct-icon quota for this round
    const totalSpawns = computeTotalExpectedSpawns();
    remainingTotalRef.current = totalSpawns;
    remainingCorrectRef.current = Math.round(totalSpawns * CORRECT_RATIO);

    // 1-second countdown
    const timer = setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        clearInterval(timer);
        endGame();
      }
    }, 1000);

    // Game loop
    let lastFrame = performance.now();

    const tick = (now: number) => {
      if (!gameActiveRef.current) return;

      const dt = now - lastFrame;
      lastFrame = now;
      const dtFactor = dt / (1000 / 60); // normalise to 60fps

      const phase = getPhase(timeLeftRef.current);

      // Spawn
      if (now - lastSpawnRef.current >= phase.spawnInterval) {
        spawnIcon(now);
      }

      // Move & cull
      iconsRef.current = iconsRef.current
        .map(ic => ({ ...ic, y: ic.y + ic.speed * dtFactor }))
        .filter(ic => ic.y < containerH + ICON_SIZE);

      setIcons([...iconsRef.current]);

      rafRef.current = requestAnimationFrame(tick);
    };

    lastSpawnRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(rafRef.current);
      gameActiveRef.current = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleIconTap = useCallback((
    icon: FallingIcon,
    e: React.TouchEvent | React.MouseEvent,
  ) => {
    e.stopPropagation();
    if (!gameActiveRef.current) return;

    // Remove tapped icon immediately
    iconsRef.current = iconsRef.current.filter(i => i.id !== icon.id);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const fbX = rect.left + rect.width / 2;
    const fbY = rect.top;

    if (icon.type === 'correct') {
      scoreRef.current += POINTS_CORRECT;
      tapsCorrectRef.current += 1;
      setScore(scoreRef.current);
      addFeedback(`+${POINTS_CORRECT}`, 'correct', fbX, fbY);
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - POINTS_WRONG);
      tapsWrongRef.current += 1;
      setScore(scoreRef.current);
      addFeedback(`-${POINTS_WRONG}`, 'wrong', fbX, fbY);
    }
  }, []);

  const addFeedback = (text: string, type: 'correct' | 'wrong', x: number, y: number) => {
    const id = uid();
    setFeedbacks(prev => [...prev, { id, text, type, x, y }]);
    setTimeout(() => setFeedbacks(prev => prev.filter(f => f.id !== id)), 800);
  };

  return (
    <div className="game-screen" ref={containerRef}>
      {/* HUD */}
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Bodovi</span>
          <span className="hud-value">{score}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label" style={{ textAlign: 'center' }}>{playerName}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Vrijeme</span>
          <span className={`hud-value${timeLeft <= 10 ? ' time-warning' : ''}`}>
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Falling icons */}
      {icons.map(icon => (
        <div
          key={icon.id}
          className="falling-icon"
          style={{
            left: icon.x,
            top: icon.y,
            width: ICON_SIZE,
            height: ICON_SIZE,
            transform: `rotate(${icon.rotation}deg)`,
          }}
          onTouchStart={e => handleIconTap(icon, e)}
          onClick={e => handleIconTap(icon, e)}
        >
          <img src={icon.src} alt={icon.type} draggable={false} />
        </div>
      ))}

      {/* Hit feedback */}
      {feedbacks.map(fb => (
        <div
          key={fb.id}
          className={`hit-feedback ${fb.type}`}
          style={{ left: fb.x - 24, top: fb.y - 20 }}
        >
          {fb.text}
        </div>
      ))}
    </div>
  );
}
