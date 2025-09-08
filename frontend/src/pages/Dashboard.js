import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMatches, getPlayers, getTeams } from '../services/api';

// Chart imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [recentMatches, setRecentMatches] = useState([]);
  const [topPlayers, setTopPlayers] = useState([]);
  const [teamStats, setTeamStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch recent matches (first page, 5 per page)
        const matchesData = await getMatches(1, 5);
        setRecentMatches(matchesData.matches || []);
        
        // Fetch top players (would normally use a specific endpoint, using regular players endpoint for demo)
        const playersData = await getPlayers(1, 5);
        setTopPlayers(playersData.players || []);
        
        // Fetch team data
        const teamsData = await getTeams();
        // In a real app, this would come from an analytics endpoint with actual stats
        // Creating dummy data for demonstration
        const teamStatsData = (teamsData || []).slice(0, 5).map(team => ({
          name: team.name,
          wins: Math.floor(Math.random() * 15) + 5,
          losses: Math.floor(Math.random() * 10)
        }));
        setTeamStats(teamStatsData);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Chart data for team performance
  const chartData = {
    labels: teamStats.map(team => team.name),
    datasets: [
      {
        label: 'Wins',
        data: teamStats.map(team => team.wins),
        backgroundColor: 'rgba(30, 58, 138, 0.7)',
      },
      {
        label: 'Losses',
        data: teamStats.map(team => team.losses),
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Team Performance',
      },
    },
    scales: {
      x: {
        stacked: false,
      },
      y: {
        stacked: false,
      },
    },
  };

  if (loading) {
    return <div className="loading">Loading dashboard data...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <h1>Cricket Analytics Dashboard</h1>
      
      {/* Key Stats Summary */}
      <div className="grid-container" style={{ marginBottom: '30px' }}>
        <div className="stat-card">
          <h3>Total Matches</h3>
          <div className="stat-value">120</div>
          <div className="stat-label">Across all tournaments</div>
        </div>
        
        <div className="stat-card">
          <h3>Players</h3>
          <div className="stat-value">150</div>
          <div className="stat-label">Active players</div>
        </div>
        
        <div className="stat-card">
          <h3>Teams</h3>
          <div className="stat-value">10</div>
          <div className="stat-label">Professional teams</div>
        </div>
        
        <div className="stat-card">
          <h3>Analytics Run</h3>
          <div className="stat-value">2,450</div>
          <div className="stat-label">Insights generated</div>
        </div>
      </div>
      
      {/* Recent Matches */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Matches</h2>
          <Link to="/matches" className="btn btn-primary">View All</Link>
        </div>
        
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Teams</th>
              <th>Venue</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {recentMatches.length > 0 ? (
              recentMatches.map(match => (
                <tr key={match._id}>
                  <td>{match.date}</td>
                  <td>
                    <Link to={`/matches/${match._id}`}>
                      {match.team1?.name} vs {match.team2?.name}
                    </Link>
                  </td>
                  <td>{match.venue}</td>
                  <td>
                    {match.result?.winner ? 
                      `${match.result.winner} won by ${match.result.margin}` : 
                      match.result?.status || 'Pending'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No recent matches found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Team Performance Chart */}
      <div className="card" style={{ marginTop: '30px' }}>
        <div className="card-header">
          <h2 className="card-title">Team Performance</h2>
        </div>
        <Bar options={chartOptions} data={chartData} height={80} />
      </div>
      
      {/* Top Players */}
      <div className="card" style={{ marginTop: '30px' }}>
        <div className="card-header">
          <h2 className="card-title">Top Performing Players</h2>
          <Link to="/players" className="btn btn-primary">View All</Link>
        </div>
        
        <div className="grid-container">
          {topPlayers.map(player => (
            <div key={player._id} className="card" style={{ margin: '0' }}>
              <h3>
                <Link to={`/players/${player._id}`}>{player.name}</Link>
              </h3>
              <p><strong>Role:</strong> {player.role}</p>
              <p><strong>Team:</strong> {player.team_name || 'Unknown'}</p>
              <p><strong>Matches:</strong> {player.matches_played}</p>
              {/* In a real app, we would show actual stats here */}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
