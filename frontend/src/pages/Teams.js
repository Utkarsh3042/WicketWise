import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTeams } from '../services/api';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const data = await getTeams();
        setTeams(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching teams:', err);
        setError('Failed to load teams. Please try again later.');
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  if (loading) {
    return <div className="loading">Loading teams...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <h1>Cricket Teams</h1>
      
      <div className="grid-container">
        {teams.map(team => (
          <div key={team._id} className="card">
            <h2>
              <Link to={`/teams/${team._id}`}>{team.name}</Link>
            </h2>
            <p><strong>Home Venue:</strong> {team.home_venue}</p>
            <p><strong>Established:</strong> {team.established}</p>
            <p><strong>Titles:</strong> {team.titles}</p>
            <Link to={`/teams/${team._id}`} className="btn btn-primary">View Details</Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Teams;