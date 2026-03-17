import { useState, useEffect } from 'react';
import { fetchMatches, fetchStandings } from '../api/footballApi';

export const useFootballData = () => {
  const [matches, setMatches] = useState(null);
  const [standings, setStandings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [matchesData, standingsData] = await Promise.all([
          fetchMatches(),
          fetchStandings(),
        ]);
        setMatches(matchesData);
        setStandings(standingsData);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return { matches, standings, loading, error };
};
