import { useMemo } from 'react';
import { useFootballData } from './hooks/useFootballData';
import Header from './components/Header';
import LiveMatches from './components/LiveMatches';
import KnockoutBracket from './components/KnockoutBracket';
import UpcomingMatches from './components/UpcomingMatches';
import StandingsTable from './components/StandingsTable';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBanner from './components/ErrorBanner';
import styles from './App.module.css';

export default function App() {
  const { matches, standings, loading, error } = useFootballData();

  const season = useMemo(() => {
    const year = matches?.filters?.season ? parseInt(matches.filters.season) : null;
    if (!year) return '2025/26';
    return `${year}/${(year + 1).toString().slice(2)}`;
  }, [matches]);

  const emblem = matches?.competition?.emblem;

  return (
    <div className={styles.app}>
      <Header season={season} emblem={emblem} />

      <main className={styles.main}>
        {loading && <LoadingSpinner message="Fetching Champions League data..." />}
        {error && <ErrorBanner message={error} />}

        {!loading && !error && (
          <div className={styles.content}>
            <LiveMatches matches={matches} />

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Upcoming Matches</h2>
                <p className={styles.sectionDesc}>
                  Next fixtures with win probability based on league standings
                </p>
              </div>
              <UpcomingMatches matches={matches} standings={standings} />
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Knockout Stage</h2>
                <p className={styles.sectionDesc}>
                  Two-legged ties · First and second leg scores · Aggregate totals
                </p>
              </div>
              <KnockoutBracket matches={matches} />
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>League Phase Standings</h2>
                <p className={styles.sectionDesc}>All 36 clubs · Click column headers to sort</p>
              </div>
              <StandingsTable standings={standings} />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
