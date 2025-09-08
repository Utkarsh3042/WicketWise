import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPlayers } from '../services/api';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    role: '',
    team: ''
  });

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        setLoading(true);
        const data = await getPlayers(page, 12, filters);
        setPlayers(data.players || []);
        setTotalPages(data.pages || 1);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching players:', err);
        setError('Failed to load players. Please try again later.');
        setLoading(false);
      }
    };

    fetchPlayers();
  }, [page, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prevFilters => ({
      ...prevFilters,
      [name]: value
    }));
    setPage(1);  // Reset to first page when filters change
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  if (loading && page === 1) {
    return <div className="loading">Loading players...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <h1>Cricket Players</h1>
      
      {/* Filters */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h2 className="card-title">Filters</h2>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label htmlFor="role" className="form-label">Role:</label>
            <select 
              id="role" 
              name="role" 
              className="form-input"
              value={filters.role}
              onChange={handleFilterChange}
            >
              <option value="">All Roles</option>
              <option value="Batsman">Batsman</option>
              <option value="Bowler">Bowler</option>
              <option value="All-rounder">All-rounder</option>
              <option value="Wicket-keeper">Wicket-keeper</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label htmlFor="team" className="form-label">Team:</label>
            <input 
              type="text" 
              id="team" 
              name="team" 
              className="form-input" 
              placeholder="Filter by team name"
              value={filters.team}
              onChange={handleFilterChange}
            />
          </div>
        </div>
      </div>
      
      {/* Players Grid */}
      <div className="grid-container">
        {players.map(player => (
          <div key={player._id} className="card" style={{ padding: '15px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
              <Link to={`/players/${player._id}`}>{player.name}</Link>
            </h2>
            <div>
              <p><strong>Role:</strong> {player.role}</p>
              <p><strong>Batting:</strong> {player.batting_style}</p>
              {player.role !== "Wicket-keeper" && (
                <p><strong>Bowling:</strong> {player.bowling_style || 'N/A'}</p>
              )}
              <p><strong>Matches:</strong> {player.matches_played}</p>
            </div>
            <div style={{ marginTop: '15px' }}>
              <Link to={`/players/${player._id}`} className="btn btn-primary">View Stats</Link>
            </div>
          </div>
        ))}
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px', gap: '10px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
          >
            Previous
          </button>
          <span style={{ padding: '8px 16px', background: '#f0f0f0', borderRadius: '4px' }}>
            Page {page} of {totalPages}
          </span>
          <button 
            className="btn btn-secondary" 
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Players;