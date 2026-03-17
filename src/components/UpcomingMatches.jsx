import { useMemo } from 'react';
import { isUpcoming, isToday, formatMatchDate, formatMatchTime, calculateWinProbability } from '../utils/helpers';
import TeamCrest from './TeamCrest';
import styles from './UpcomingMatches.module.css';

const LIVE_STATUSES = ['IN_PLAY', 'PAUSED', 'LIVE'];
const SKIP_STATUSES = ['FINISHED', 'CANCELLED', 'POSTPONED', 'SUSPENDED', ...LIVE_STATUSES];

function WinProbBar({ home, away, homeTeam, awayTeam }) {
  return (
    <div className={styles.probContainer}>
      <span className={styles.probLabel}>{home}%</span>
      <div className={styles.probBar}>
        <div
          className={styles.probHome}
          style={{ width: `${home}%` }}
          title={`${homeTeam.shortName || homeTeam.name}: ${home}%`}
        />
        <div
          className={styles.probAway}
          style={{ width: `${away}%` }}
          title={`${awayTeam.shortName || awayTeam.name}: ${away}%`}
        />
      </div>
      <span className={styles.probLabel}>{away}%</span>
    </div>
  );
}

function MatchCard({ match, standings }) {
  const { home, away } = calculateWinProbability(match.homeTeam, match.awayTeam, standings);
  const stage = match.stage?.replace(/_/g, ' ') || '';

  return (
    <div className={styles.card}>
      <div className={styles.cardMeta}>
        <span className={styles.stage}>{stage}</span>
        <span className={styles.dateTime}>
          {formatMatchDate(match.utcDate)} · {formatMatchTime(match.utcDate)}
        </span>
      </div>

      <div className={styles.teams}>
        <div className={styles.team}>
          <TeamCrest team={match.homeTeam} size={40} />
          <div className={styles.teamDetails}>
            <span className={styles.teamName}>{match.homeTeam.shortName || match.homeTeam.name}</span>
            <span className={styles.teamTag}>Home</span>
          </div>
        </div>

        <div className={styles.vs}>VS</div>

        <div className={`${styles.team} ${styles.teamAway}`}>
          <div className={`${styles.teamDetails} ${styles.teamDetailsRight}`}>
            <span className={styles.teamName}>{match.awayTeam.shortName || match.awayTeam.name}</span>
            <span className={styles.teamTag}>Away</span>
          </div>
          <TeamCrest team={match.awayTeam} size={40} />
        </div>
      </div>

      <WinProbBar
        home={home}
        away={away}
        homeTeam={match.homeTeam}
        awayTeam={match.awayTeam}
      />
    </div>
  );
}

export default function UpcomingMatches({ matches, standings }) {
  const { todayMatches, byDate } = useMemo(() => {
    if (!matches?.matches) return { todayMatches: [], byDate: {} };

    const eligible = matches.matches
      .filter((m) => !SKIP_STATUSES.includes(m.status))
      .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate));

    const today = eligible.filter((m) => isToday(m.utcDate));
    const upcoming = eligible.filter((m) => !isToday(m.utcDate) && isUpcoming(m.utcDate));

    const grouped = upcoming.reduce((acc, m) => {
      const d = formatMatchDate(m.utcDate);
      if (!acc[d]) acc[d] = [];
      acc[d].push(m);
      return acc;
    }, {});

    return { todayMatches: today, byDate: grouped };
  }, [matches]);

  if (todayMatches.length === 0 && Object.keys(byDate).length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>📅</div>
        <p>No upcoming matches scheduled.</p>
        <p className={styles.emptyHint}>All matches may have already been played.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.probLegend}>
        <span className={styles.legendDot} style={{ background: 'var(--cl-blue)' }} />
        <span>Win probability based on league phase standings</span>
      </div>

      {todayMatches.length > 0 && (
        <div className={styles.dateGroup}>
          <h3 className={`${styles.dateHeader} ${styles.todayHeader}`}>Today</h3>
          <div className={styles.cards}>
            {todayMatches.map((m) => (
              <MatchCard key={m.id} match={m} standings={standings} />
            ))}
          </div>
        </div>
      )}

      {Object.entries(byDate).map(([date, dayMatches]) => (
        <div key={date} className={styles.dateGroup}>
          <h3 className={styles.dateHeader}>{date}</h3>
          <div className={styles.cards}>
            {dayMatches.map((m) => (
              <MatchCard key={m.id} match={m} standings={standings} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
