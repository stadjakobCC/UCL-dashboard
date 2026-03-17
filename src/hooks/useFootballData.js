import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchMatches, fetchStandings } from '../api/footballApi';

const LIVE_STATUSES = ['IN_PLAY', 'PAUSED', 'LIVE'];
const POLL_INTERVAL = 60_000;

export const useFootballData = () => {
  const [matches, setMatches] = useState(null);
  const [standings, setStandings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const loadData = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      setError(null);
      const [matchesData, standingsData] = await Promise.all([
        fetchMatches(),
        fetchStandings(),
      ]);
      setMatches(matchesData);
      setStandings(standingsData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load data');
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
    intervalRef.current = setInterval(() => loadData(false), POLL_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [loadData]);

  return { matches, standings, loading, error, lastUpdated };
};
