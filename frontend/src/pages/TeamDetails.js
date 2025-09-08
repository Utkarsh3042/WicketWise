import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTeamById, getTeamMatches, getTeamPerformance } from '../services/api';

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

const TeamDetails = () => {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [matches, setMatches] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeamData = async () => {
      try {
        setLoading(true);
        
        // Fetch team details
        const teamData = await getTeamById(id);
        setTeam(teamData);
        
        // Fetch team matches
        const matchesData = await getTeamMatches(id, 1, 5);
        setMatches(matchesData.matches || []);
        
        // Fetch team performance
        const performanceData = await getTeamPerformance(id);
        setPerformance(performanceData);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching team data:', err);
        setError('Failed to load team data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchTeamData();
  }, [id]);

  if (loading) {
    return <div className="loading">Loading team data...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!team) {
    return <div className="not-found">Team not found</div>;
  }

  // Prepare performance chart data
  const performanceChartData = performance ? {
    labels: ['Won', 'Lost', 'Tied/No Result'],
    datasets: [
      {
        label: 'Match Results',
        data: [
          performance.win_loss_record.won,
          performance.win_loss_record.lost,
          performance.win_loss_record.tied
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.7)',
          'rgba(255, 99, 132, 0.7)',
          'rgba(201, 203, 207, 0.7)'
        ],
        borderColor: [
          'rgb(75, 192, 192)',
          'rgb(255, 99, 132)',
          'rgb(201, 203, 207)'
        ],
        borderWidth: 1
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Match Results',
      },
    },
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>{team.name}</h1>
        <Link to="/teams" className="btn btn-secondary">Back to Teams</Link>
      </div>
      
      {/* Team Information */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Team Information</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p><strong>Home Venue:</strong> {team.home_venue}</p>
            <p><strong>Established:</strong> {team.established}</p>
            <p><strong>Primary Color:</strong> {team.primary_color}</p>
          </div>
          <div>
            <p><strong>Titles:</strong> {team.titles}</p>
            <p><strong>Coach:</strong> {team.coach}</p>
            <p><strong>Captain:</strong> {team.captain_name || 'Not specified'}</p>
          </div>
        </div>
      </div>
      
      {/* Team Statistics */}
      {team.statistics && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Team Statistics</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            <div className="stat-card">
              <h3>Matches Played</h3>
              <div className="stat-value">{team.statistics.matches_played}</div>
            </div>
            <div className="stat-card">
              <h3>Matches Won</h3>
              <div className="stat-value">{team.statistics.matches_won}</div>
            </div>
            <div className="stat-card">
              <h3>Win Percentage</h3>
              <div className="stat-value">{team.statistics.win_percentage}%</div>
            </div>
            <div className="stat-card">
              <h3>Highest Score</h3>
              <div className="stat-value">{team.statistics.highest_team_score}</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Performance Chart */}
      {performanceChartData && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Team Performance</h2>
          </div>
          <Bar options={chartOptions} data={performanceChartData} height={100} />
        </div>
      )}
      
      {/* Team Players */}
      {team.players && team.players.length > 0 && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Team Players</h2>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Batting Style</th>
                <th>Bowling Style</th>
              </tr>
            </thead>
            <tbody>
              {team.players.map(player => (
                <tr key={player._id}>
                  <td>
                    <Link to={`/players/${player._id}`}>{player.name}</Link>
                  </td>
                  <td>{player.role}</td>
                  <td>{player.batting_style}</td>
                  <td>{player.bowling_style || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Recent Matches */}
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <h2 className="card-title">Recent Matches</h2>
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
            {matches.length > 0 ? (
              matches.map(match => (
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
    </div>
  );
};

export default TeamDetails;