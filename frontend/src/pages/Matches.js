import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMatches } from '../services/api';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    venue: '',
    team: ''
  });

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const data = await getMatches(page, 10, filters);
        setMatches(data.matches || []);
        setTotalPages(data.pages || 1);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching matches:', err);
        setError('Failed to load matches. Please try again later.');
        setLoading(false);
      }
    };

    fetchMatches();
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

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading && page === 1) {
    return <div className="loading">Loading matches...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <h1>Cricket Matches</h1>
      
      {/* Filters */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h2 className="card-title">Filters</h2>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label htmlFor="venue" className="form-label">Venue:</label>
            <input 
              type="text" 
              id="venue" 
              name="venue" 
              className="form-input" 
              placeholder="Filter by venue"
              value={filters.venue}
              onChange={handleFilterChange}
            />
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
      
      {/* Matches List */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Format</th>
              <th>Teams</th>
              <th>Venue</th>
              <th>Result</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {matches.length > 0 ? (
              matches.map(match => (
                <tr key={match._id}>
                  <td>{formatDate(match.date)}</td>
                  <td>{match.format}</td>
                  <td>
                    <strong>{match.team1?.name}</strong> vs <strong>{match.team2?.name}</strong>
                  </td>
                  <td>{match.venue}</td>
                  <td>
                    {match.result?.winner ? 
                      <span>{match.result.winner} won by {match.result.margin}</span> : 
                      <span>{match.result?.status || 'Pending'}</span>}
                  </td>
                  <td>
                    <Link to={`/matches/${match._id}`} className="btn btn-primary">Details</Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>No matches found</td>
              </tr>
            )}
          </tbody>
        </table>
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

export default Matches;