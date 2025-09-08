import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// API for matches
export const getMatches = async (page = 1, perPage = 10, filters = {}) => {
  try {
    let queryParams = new URLSearchParams({
      page,
      per_page: perPage,
      ...filters
    });
    
    const response = await axios.get(`${API_URL}/matches?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching matches:', error);
    throw error;
  }
};

export const getMatchById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/matches/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching match with id ${id}:`, error);
    throw error;
  }
};

// API for players
export const getPlayers = async (page = 1, perPage = 20, filters = {}) => {
  try {
    let queryParams = new URLSearchParams({
      page,
      per_page: perPage,
      ...filters
    });
    
    const response = await axios.get(`${API_URL}/players?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching players:', error);
    throw error;
  }
};

export const getPlayerById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/players/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching player with id ${id}:`, error);
    throw error;
  }
};

export const getPlayerMatches = async (id, page = 1, perPage = 10) => {
  try {
    let queryParams = new URLSearchParams({
      page,
      per_page: perPage
    });
    
    const response = await axios.get(`${API_URL}/players/${id}/matches?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching matches for player with id ${id}:`, error);
    throw error;
  }
};

// API for teams
export const getTeams = async () => {
  try {
    const response = await axios.get(`${API_URL}/teams`);
    return response.data;
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }
};

export const getTeamById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/teams/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching team with id ${id}:`, error);
    throw error;
  }
};

export const getTeamMatches = async (id, page = 1, perPage = 10) => {
  try {
    let queryParams = new URLSearchParams({
      page,
      per_page: perPage
    });
    
    const response = await axios.get(`${API_URL}/teams/${id}/matches?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching matches for team with id ${id}:`, error);
    throw error;
  }
};

// API for analytics
export const getPlayerPerformanceTrends = async (id, numMatches = 10) => {
  try {
    const response = await axios.get(`${API_URL}/analytics/performance_trends/${id}?matches=${numMatches}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching performance trends for player with id ${id}:`, error);
    throw error;
  }
};

export const getTeamPerformance = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/analytics/team_performance/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching performance analytics for team with id ${id}:`, error);
    throw error;
  }
};

export const getMatchPredictions = async (team1Id, team2Id, venue = '') => {
  try {
    const queryParams = new URLSearchParams({
      team1: team1Id,
      team2: team2Id,
    });
    
    if (venue) {
      queryParams.append('venue', venue);
    }
    
    const response = await axios.get(`${API_URL}/analytics/match-prediction?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching match prediction:', error);
    throw error;
  }
};

export const getHeadToHead = async (entityType, entity1Id, entity2Id) => {
  try {
    const queryParams = new URLSearchParams({
      entity_type: entityType,
      entity1: entity1Id,
      entity2: entity2Id,
    });
    
    const response = await axios.get(`${API_URL}/analytics/head-to-head?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching head-to-head analysis:', error);
    throw error;
  }
};
