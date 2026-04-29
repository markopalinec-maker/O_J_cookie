import { LeaderboardEntry, LastResult } from '../../App';

interface Props {
  onStart: () => void;
  leaderboard: LeaderboardEntry[];
  lastResult: LastResult | null;
}

export default function WelcomeScreen({ onStart, leaderboard, lastResult }: Props) {
  const handleTap = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    onStart();
  };

  // Split leaderboard into podium (top 3)
  const top3 = leaderboard.slice(0, 3);

  // Podium order: 2nd, 1st, 3rd
  const podiumOrder = [top3[1], top3[0], top3[2]];
  const podiumRanks = [2, 1, 3];

  return (
    <div className="idle-screen" onTouchStart={handleTap} onClick={handleTap}>
      {/* Logo */}
      <div className="idle-header">
        <img src="/logo.svg" alt="OMODA | JAECOO" className="idle-logo" />
      </div>

      {/* 3-panel body */}
      <div className="idle-body">

        {/* LEFT PANEL — last result / welcome */}
        <div className="idle-panel idle-panel-left">
          {lastResult ? (
            <div className="idle-result">
              <div className="idle-cestitamo">ČESTITAMO!</div>
              <p className="idle-result-game">
                Odlična igra,{' '}
                <span className="idle-accent">{lastResult.name}!</span>
              </p>
              <p className="idle-result-score">
                Osvojio si{' '}
                <span className="idle-accent">{lastResult.score}</span>
                {' '}bodova!
              </p>
            </div>
          ) : (
            <div className="idle-welcome">
              <p className="idle-welcome-text">Tapni za<br />početak!</p>
            </div>
          )}
        </div>

        {/* CENTRE PANEL — leaderboard */}
        <div className="idle-panel idle-panel-centre">
          {leaderboard.length === 0 ? (
            <div className="idle-empty">
              <p className="idle-empty-text">Budi prvi<br />na listi!</p>
            </div>
          ) : (
            <>
              {/* Podium — always show all 3 slots; empty ones are dimmed */}
              <div className="idle-podium">
                {podiumOrder.map((entry, i) => {
                  const rank = podiumRanks[i];
                  const isFirst = rank === 1;
                  const isEmpty = !entry;
                  return (
                    <div
                      key={i}
                      className={`idle-podium-slot${isFirst ? ' idle-podium-first' : ''}${isEmpty ? ' idle-podium-slot-empty' : ''}`}
                    >
                      <div className="idle-podium-avatar">
                        <img
                          src={isFirst ? '/avatar-1st.png' : '/avatar-2nd.png'}
                          alt=""
                          className="idle-avatar-ring"
                        />
                        {!isEmpty && (
                          <img src="/avatar.png" alt="" className="idle-avatar-face" />
                        )}
                        <div className="idle-rank-badge">
                          <img src="/rank-badge.svg" alt="" className="idle-rank-bg" />
                          <span className="idle-rank-num">{rank}</span>
                        </div>
                      </div>
                      <p className="idle-podium-name">{entry ? entry.name.split(' ')[0] : '—'}</p>
                      {entry && (
                        <p className="idle-podium-score">
                          {entry.score} pts
                          <img src="/score-star.svg" alt="" className="idle-star" />
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* List rows */}
              <div className="idle-list">
                {leaderboard.map((entry, i) => {
                  const rank = i + 1;
                  const isCurrentPlayer = lastResult && entry.name === lastResult.name && entry.score === lastResult.score;
                  return (
                    <div key={i} className={`idle-row ${isCurrentPlayer ? 'idle-row-highlight' : ''}`}>
                      <span className="idle-row-rank">{rank}</span>
                      <img src="/avatar.png" alt="" className="idle-row-avatar" />
                      <span className="idle-row-name">{entry.name}</span>
                      <span className="idle-row-score">
                        {entry.score}
                        <img src="/score-star.svg" alt="" className="idle-star idle-star-sm" />
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* RIGHT PANEL — QR code */}
        <div className="idle-panel idle-panel-right">
          <div className="idle-qr-wrap">
            <img src="/qr-code.svg" alt="" className="idle-qr-bg" />
            <img src="/qr-pattern.svg" alt="QR code" className="idle-qr-pattern" />
          </div>
          <p className="idle-qr-label">Saznaj više o brendu!</p>
          <p className="idle-social">@omodajaecoo_cro</p>
        </div>

      </div>
    </div>
  );
}
