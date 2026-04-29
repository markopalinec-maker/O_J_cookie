interface Props {
  playerName: string;
  score: number;
  tapsCorrect: number;
  tapsWrong: number;
  onPlayAgain: () => void;
}

export default function ResultScreen({ playerName, score, tapsCorrect, tapsWrong, onPlayAgain }: Props) {
  return (
    <div className="screen">
      <div className="screen-overlay" />
      <div className="screen-content">
        <div className="result-card">
          <p className="result-label">Rezultat za</p>
          <p className="result-name">{playerName}</p>

          <p className="result-label" style={{ marginTop: 12 }}>Tvoj rezultat</p>
          <p className="result-score">{score}</p>

          <div className="result-stats">
            <div className="stat">
              <span className="stat-value green">{tapsCorrect}</span>
              <span className="stat-label">Točno</span>
            </div>
            <div className="stat">
              <span className="stat-value red">{tapsWrong}</span>
              <span className="stat-label">Pogrešno</span>
            </div>
          </div>
        </div>

        <button
          className="btn"
          onTouchStart={onPlayAgain}
          onClick={onPlayAgain}
        >
          Igraj ponovo
        </button>
      </div>
    </div>
  );
}
