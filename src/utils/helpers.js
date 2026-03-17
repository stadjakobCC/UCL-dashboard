import { format, parseISO, isAfter, isBefore, addHours, addDays } from 'date-fns';

export const formatMatchDate = (dateStr) => {
  try {
    const date = parseISO(dateStr);
    return format(date, 'EEE, MMM d');
  } catch {
    return dateStr;
  }
};

export const formatMatchTime = (dateStr) => {
  try {
    const date = parseISO(dateStr);
    return format(date, 'HH:mm');
  } catch {
    return '';
  }
};

export const isUpcoming = (dateStr) => {
  try {
    const date = parseISO(dateStr);
    return isAfter(date, new Date());
  } catch {
    return false;
  }
};

export const isLive = (dateStr, status) => {
  if (status === 'IN_PLAY' || status === 'PAUSED') return true;
  try {
    const date = parseISO(dateStr);
    const now = new Date();
    return isAfter(now, date) && isBefore(now, addHours(date, 2));
  } catch {
    return false;
  }
};

export const isToday = (dateStr) => {
  try {
    const date = parseISO(dateStr);
    const now = new Date();
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  } catch {
    return false;
  }
};

export const isThisWeek = (dateStr) => {
  try {
    const date = parseISO(dateStr);
    const now = new Date();
    return isAfter(date, now) && isBefore(date, addDays(now, 7));
  } catch {
    return false;
  }
};

// Calculate win probability based on standings points + recent form
export const calculateWinProbability = (homeTeam, awayTeam, standings) => {
  if (!standings || !standings.standings) return { home: 50, away: 50 };

  const table = standings.standings[0]?.table || [];

  const findTeam = (teamId) => table.find((row) => row.team.id === teamId);

  const homeRow = findTeam(homeTeam.id);
  const awayRow = findTeam(awayTeam.id);

  if (!homeRow || !awayRow) return { home: 50, away: 50 };

  const homeScore = homeRow.points * 2 + (homeRow.goalsFor - homeRow.goalsAgainst);
  const awayScore = awayRow.points * 2 + (awayRow.goalsFor - awayRow.goalsAgainst);

  const total = Math.abs(homeScore) + Math.abs(awayScore);
  if (total === 0) return { home: 50, away: 50 };

  // Normalize to 0-100 range with a draw buffer
  const homeNorm = ((homeScore + 50) / (homeScore + awayScore + 100)) * 100;
  const clampedHome = Math.max(20, Math.min(80, homeNorm));
  return {
    home: Math.round(clampedHome),
    away: Math.round(100 - clampedHome),
  };
};

// Group knockout matches by round and leg
export const groupKnockoutMatches = (matches) => {
  if (!matches) return {};
  const knockout = matches.filter(
    (m) =>
      m.stage === 'ROUND_OF_16' ||
      m.stage === 'QUARTER_FINALS' ||
      m.stage === 'SEMI_FINALS' ||
      m.stage === 'FINAL'
  );

  const grouped = {};
  knockout.forEach((match) => {
    if (!grouped[match.stage]) grouped[match.stage] = {};
    const key = `${Math.min(match.homeTeam.id, match.awayTeam.id)}-${Math.max(match.homeTeam.id, match.awayTeam.id)}`;
    if (!grouped[match.stage][key]) grouped[match.stage][key] = [];
    grouped[match.stage][key].push(match);
  });

  return grouped;
};

export const STAGE_LABELS = {
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter Finals',
  SEMI_FINALS: 'Semi Finals',
  FINAL: 'Final',
};

export const getTeamCrestUrl = (team) => {
  return team?.crest || null;
};
