import axios from 'axios';

const BASE_URL = '/api/v4';
const API_KEY = import.meta.env.VITE_API_KEY;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'X-Auth-Token': API_KEY,
  },
});

export const fetchMatches = async () => {
  const response = await api.get('/competitions/CL/matches');
  return response.data;
};

export const fetchStandings = async () => {
  const response = await api.get('/competitions/CL/standings');
  return response.data;
};

export default api;
