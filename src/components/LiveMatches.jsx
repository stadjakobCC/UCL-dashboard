import { useMemo } from 'react';
import { formatMatchTime } from '../utils/helpers';
import TeamCrest from './TeamCrest';
import styles from './LiveMatches.module.css';

const LIVE_STATUSES = ['IN_PLAY', 'PAUSED', 'LIVE'];

function formatMinute(match) {
  if (match.status === 'PAUSED') return 'HT';
  const min = match.minute;
  if (min == null) return 'LIVE';
  const inj = match.injuryTime;
  if (inj) return `${min}+${inj}'`;
  return `${min}'`;
}

function LiveCard({ match }) {
  const stage = match.stage?.replace(/_/g, ' ') || '';
  const homeScore = match.score?.fullTime?.home ?? match.score?.halfTime?.home ?? null;
  const awayScore = match.score?.fullTime?.away ?? match.score?.halfTime?.away ?? null;

  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        <span className={styles.liveBadge}>
          <span className={styles.liveDot} />
          {formatMinute(match)}
        </span>
        <span className={styles.stage}>{stage}</span>
        <span className={styles.time}>{formatMatchTime(match.utcDate)}</span>
      </div>

      <div className={styles.matchup}>
        <div className={styles.team}>
          <TeamCrest team={match.homeTeam} size={36} />
          <span className={styles.teamName}>{match.homeTeam.shortName || match.homeTeam.name}</span>
        </div>

        <div className={styles.score}>
          <span className={styles.scoreText}>
            {homeScore !== null ? `${homeScore} – ${awayScore}` : '– –'}
          </span>
        </div>

        <div className={`${styles.team} ${styles.teamAway}`}>
          <span className={styles.teamName}>{match.awayTeam.shortName || match.awayTeam.name}</span>
          <TeamCrest team={match.awayTeam} size={36} />
        </div>
      </div>
    </div>
  );
}

export default function LiveMatches({ matches }) {
  const liveMatches = useMemo(() => {
    if (!matches?.matches) return [];
    return matches.matches.filter((m) => LIVE_STATUSES.includes(m.status));
  }, [matches]);

  if (liveMatches.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <span className={styles.liveIndicator}>
          <span className={styles.dot} />
          LIVE NOW
        </span>
        <span className={styles.count}>
          {liveMatches.length} match{liveMatches.length > 1 ? 'es' : ''} in progress
        </span>
      </div>
      <div className={styles.cards}>
        {liveMatches.map((m) => (
          <LiveCard key={m.id} match={m} />
        ))}
      </div>
    </section>
  );
}
