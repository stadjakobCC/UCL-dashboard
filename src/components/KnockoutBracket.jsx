import { useMemo } from 'react';
import { groupKnockoutMatches, STAGE_LABELS, formatMatchDate } from '../utils/helpers';
import TeamCrest from './TeamCrest';
import styles from './KnockoutBracket.module.css';

function MatchupCard({ matches }) {
  if (!matches || matches.length === 0) return null;

  // Sort legs: first leg before second leg
  const sorted = [...matches].sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate));
  const leg1 = sorted[0];
  const leg2 = sorted[1];

  const homeTeam = leg1.homeTeam;
  const awayTeam = leg1.awayTeam;

  const leg1Score =
    leg1.score?.fullTime?.home != null
      ? `${leg1.score.fullTime.home} – ${leg1.score.fullTime.away}`
      : null;

  const leg2Score =
    leg2?.score?.fullTime?.home != null
      ? `${leg2.score.fullTime.home} – ${leg2.score.fullTime.away}`
      : null;

  // Aggregate scores (note: in leg2, home/away are reversed)
  let agg1 = null;
  let agg2 = null;
  if (leg1Score && leg2Score) {
    agg1 =
      (leg1.score.fullTime.home || 0) + (leg2.score.fullTime.away || 0);
    agg2 =
      (leg1.score.fullTime.away || 0) + (leg2.score.fullTime.home || 0);
  }

  const getWinner = () => {
    if (agg1 == null || agg2 == null) return null;
    if (agg1 > agg2) return homeTeam.id;
    if (agg2 > agg1) return awayTeam.id;
    return null; // draw — could be extra time / pens
  };

  const winner = getWinner();

  return (
    <div className={styles.card}>
      <div className={styles.teamRow}>
        <div className={`${styles.teamInfo} ${winner === homeTeam.id ? styles.winner : winner && winner !== homeTeam.id ? styles.loser : ''}`}>
          <TeamCrest team={homeTeam} size={28} />
          <span className={styles.teamName}>{homeTeam.shortName || homeTeam.name}</span>
        </div>
        <div className={styles.scores}>
          <span className={styles.score}>{leg1Score ? leg1.score.fullTime.home : '–'}</span>
          <span className={styles.score}>{leg2Score ? leg2.score.fullTime.away : '–'}</span>
          {agg1 != null && <span className={styles.agg}>{agg1}</span>}
        </div>
      </div>

      <div className={styles.separator} />

      <div className={styles.teamRow}>
        <div className={`${styles.teamInfo} ${winner === awayTeam.id ? styles.winner : winner && winner !== awayTeam.id ? styles.loser : ''}`}>
          <TeamCrest team={awayTeam} size={28} />
          <span className={styles.teamName}>{awayTeam.shortName || awayTeam.name}</span>
        </div>
        <div className={styles.scores}>
          <span className={styles.score}>{leg1Score ? leg1.score.fullTime.away : '–'}</span>
          <span className={styles.score}>{leg2Score ? leg2.score.fullTime.home : '–'}</span>
          {agg2 != null && <span className={styles.agg}>{agg2}</span>}
        </div>
      </div>

      <div className={styles.legLabels}>
        <span>Leg 1</span>
        <span>{leg2 ? formatMatchDate(leg2.utcDate) : 'TBD'}</span>
        <span>AGG</span>
      </div>
    </div>
  );
}

function FinalCard({ matches }) {
  if (!matches || matches.length === 0) return null;
  const match = matches[0];
  const home = match.homeTeam;
  const away = match.awayTeam;

  const homeScore = match.score?.fullTime?.home;
  const awayScore = match.score?.fullTime?.away;
  const played = homeScore != null;

  const winner =
    played && homeScore !== awayScore
      ? homeScore > awayScore
        ? home.id
        : away.id
      : null;

  return (
    <div className={`${styles.card} ${styles.finalCard}`}>
      <div className={styles.finalBadge}>FINAL</div>
      <div className={styles.finalDate}>{formatMatchDate(match.utcDate)}</div>
      <div className={styles.finalMatchup}>
        <div className={`${styles.finalTeam} ${winner === home.id ? styles.winner : winner ? styles.loser : ''}`}>
          <TeamCrest team={home} size={40} />
          <span className={styles.finalTeamName}>{home.shortName || home.name}</span>
        </div>
        <div className={styles.finalScore}>
          {played ? (
            <span className={styles.finalScoreText}>{homeScore} – {awayScore}</span>
          ) : (
            <span className={styles.finalVs}>VS</span>
          )}
        </div>
        <div className={`${styles.finalTeam} ${winner === away.id ? styles.winner : winner ? styles.loser : ''}`}>
          <TeamCrest team={away} size={40} />
          <span className={styles.finalTeamName}>{away.shortName || away.name}</span>
        </div>
      </div>
    </div>
  );
}

const ACTIVE_STATUSES = ['TIMED', 'SCHEDULED', 'IN_PLAY', 'PAUSED', 'LIVE'];
const STAGES = ['ROUND_OF_16', 'QUARTER_FINALS', 'SEMI_FINALS', 'FINAL'];

export default function KnockoutBracket({ matches }) {
  const grouped = useMemo(() => groupKnockoutMatches(matches?.matches || []), [matches]);

  const stages = STAGES;
  const hasData = stages.some((s) => grouped[s] && Object.keys(grouped[s]).length > 0);

  // Find the earliest stage that still has unfinished matches
  const currentStage = useMemo(() => {
    for (const stage of stages) {
      if (!grouped[stage]) continue;
      const allMatches = Object.values(grouped[stage]).flat();
      if (allMatches.some((m) => ACTIVE_STATUSES.includes(m.status))) return stage;
    }
    return null;
  }, [grouped]);

  if (!hasData) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>⚡</div>
        <p>Knockout bracket data not available yet.</p>
        <p className={styles.emptyHint}>Check back when the knockout stage begins.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.bracket}>
        {stages.map((stage) => {
          if (!grouped[stage]) return null;
          const matchups = Object.values(grouped[stage]);
          if (matchups.length === 0) return null;

          return (
            <div key={stage} className={styles.round}>
              <h3 className={styles.roundTitle}>
                {STAGE_LABELS[stage]}
                {stage === currentStage && (
                  <span className={styles.currentBadge}>NOW</span>
                )}
              </h3>
              <div className={styles.matchups}>
                {stage === 'FINAL'
                  ? <FinalCard matches={matchups[0]} />
                  : matchups.map((m, i) => <MatchupCard key={i} matches={m} />)
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
