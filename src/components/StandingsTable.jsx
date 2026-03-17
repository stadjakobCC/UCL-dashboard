import { useMemo, useState } from 'react';
import TeamCrest from './TeamCrest';
import styles from './StandingsTable.module.css';

const FORM_COLORS = {
  W: { bg: '#22c55e', text: '#fff' },
  D: { bg: '#f59e0b', text: '#fff' },
  L: { bg: '#ef4444', text: '#fff' },
};

function FormBadge({ result }) {
  const c = FORM_COLORS[result] || { bg: '#374151', text: '#9ca3af' };
  return (
    <span
      className={styles.formBadge}
      style={{ background: c.bg, color: c.text }}
    >
      {result}
    </span>
  );
}

function PositionBadge({ pos }) {
  const cl = pos <= 8 ? styles.posCL : pos <= 24 ? styles.posPlayoff : styles.posElim;
  return <span className={`${styles.posNum} ${cl}`}>{pos}</span>;
}

export default function StandingsTable({ standings }) {
  const [sortCol, setSortCol] = useState('position');
  const [sortDir, setSortDir] = useState('asc');

  const table = useMemo(() => {
    if (!standings?.standings) return [];
    // Find the league phase table
    const leagueStanding = standings.standings.find(
      (s) => s.type === 'TOTAL' || s.stage === 'LEAGUE_PHASE'
    ) || standings.standings[0];
    return leagueStanding?.table || [];
  }, [standings]);

  const sorted = useMemo(() => {
    const t = [...table];
    t.sort((a, b) => {
      let va = a[sortCol] ?? a.team?.[sortCol] ?? 0;
      let vb = b[sortCol] ?? b.team?.[sortCol] ?? 0;
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return t;
  }, [table, sortCol, sortDir]);

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'position' ? 'asc' : 'desc');
    }
  };

  const cols = [
    { key: 'position', label: '#', numeric: true },
    { key: 'team', label: 'Club', numeric: false },
    { key: 'playedGames', label: 'MP', numeric: true },
    { key: 'won', label: 'W', numeric: true },
    { key: 'draw', label: 'D', numeric: true },
    { key: 'lost', label: 'L', numeric: true },
    { key: 'goalsFor', label: 'GF', numeric: true },
    { key: 'goalsAgainst', label: 'GA', numeric: true },
    { key: 'goalDifference', label: 'GD', numeric: true },
    { key: 'points', label: 'Pts', numeric: true },
  ];

  if (table.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>🏆</div>
        <p>Standings not available yet.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={`${styles.legendBar} ${styles.barCL}`} />
          Automatic qualification (Top 8)
        </span>
        <span className={styles.legendItem}>
          <span className={`${styles.legendBar} ${styles.barPlayoff}`} />
          Knockout playoff (9–24)
        </span>
        <span className={styles.legendItem}>
          <span className={`${styles.legendBar} ${styles.barElim}`} />
          Eliminated (25–36)
        </span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {cols.map((c) => (
                <th
                  key={c.key}
                  className={`${styles.th} ${c.numeric ? styles.numeric : ''} ${sortCol === c.key ? styles.sortActive : ''}`}
                  onClick={() => handleSort(c.key)}
                >
                  {c.label}
                  {sortCol === c.key && (
                    <span className={styles.sortArrow}>{sortDir === 'asc' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
              ))}
              <th className={styles.th}>Form</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => {
              const zoneClass =
                row.position <= 8
                  ? styles.zoneCL
                  : row.position <= 24
                  ? styles.zonePlayoff
                  : styles.zoneElim;

              const form = (row.form || '').split(',').filter(Boolean).slice(-5);

              return (
                <tr key={row.team.id} className={`${styles.tr} ${zoneClass}`}>
                  <td className={`${styles.td} ${styles.numeric}`}>
                    <PositionBadge pos={row.position} />
                  </td>
                  <td className={styles.td}>
                    <div className={styles.clubCell}>
                      <TeamCrest team={row.team} size={24} />
                      <div>
                        <span className={styles.clubName}>
                          {row.team.shortName || row.team.name}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className={`${styles.td} ${styles.numeric}`}>{row.playedGames}</td>
                  <td className={`${styles.td} ${styles.numeric} ${styles.statW}`}>{row.won}</td>
                  <td className={`${styles.td} ${styles.numeric}`}>{row.draw}</td>
                  <td className={`${styles.td} ${styles.numeric} ${styles.statL}`}>{row.lost}</td>
                  <td className={`${styles.td} ${styles.numeric}`}>{row.goalsFor}</td>
                  <td className={`${styles.td} ${styles.numeric}`}>{row.goalsAgainst}</td>
                  <td className={`${styles.td} ${styles.numeric} ${row.goalDifference > 0 ? styles.positive : row.goalDifference < 0 ? styles.negative : ''}`}>
                    {row.goalDifference > 0 ? '+' : ''}{row.goalDifference}
                  </td>
                  <td className={`${styles.td} ${styles.numeric} ${styles.pts}`}>{row.points}</td>
                  <td className={styles.td}>
                    <div className={styles.form}>
                      {form.map((r, i) => <FormBadge key={i} result={r} />)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
