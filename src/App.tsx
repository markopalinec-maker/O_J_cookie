import { useState } from 'react';
import WelcomeScreen from './components/screens/WelcomeScreen';
import RegistrationScreen from './components/screens/RegistrationScreen';
import CountdownScreen from './components/screens/CountdownScreen';
import GameScreen from './components/screens/GameScreen';

type Screen = 'welcome' | 'registration' | 'countdown' | 'game';

export interface LeaderboardEntry {
  name: string;
  score: number;
}

export interface LastResult {
  name: string;
  score: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lastResult, setLastResult] = useState<LastResult | null>(null);

  const handleGameEnd = (score: number) => {
    setLastResult({ name: playerName, score });
    setLeaderboard(prev => {
      const updated = [...prev, { name: playerName, score }];
      updated.sort((a, b) => b.score - a.score);
      return updated.slice(0, 10);
    });
    setScreen('welcome');
  };

  return (
    <>
      {screen === 'welcome' && (
        <WelcomeScreen
          onStart={() => setScreen('registration')}
          leaderboard={leaderboard}
          lastResult={lastResult}
        />
      )}
      {screen === 'registration' && (
        <RegistrationScreen
          onPlay={(name, _email) => {
            setPlayerName(name);
            setScreen('countdown');
          }}
        />
      )}
      {screen === 'countdown' && (
        <CountdownScreen onGo={() => setScreen('game')} />
      )}
      {screen === 'game' && (
        <GameScreen
          playerName={playerName}
          onEnd={(score, _tapsCorrect, _tapsWrong) => handleGameEnd(score)}
        />
      )}
    </>
  );
}
