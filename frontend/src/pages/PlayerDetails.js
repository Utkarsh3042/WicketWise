import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPlayerById, getPlayerMatches, getPlayerPerformanceTrends } from '../services/api';

// Chart imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PlayerDetails = () => {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [playerMatches, setPlayerMatches] = useState([]);
  const [performanceTrends, setPerformanceTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchPlayerData = async () => {
      try {
        setLoading(true);
        
        // Fetch player details
        const playerData = await getPlayerById(id);
        setPlayer(playerData);
        
        // Fetch player's matches
        const matchesData = await getPlayerMatches(id, 1, 5);
        setPlayerMatches(matchesData.matches || []);
        
        // Fetch performance trends
        const trendsData = await getPlayerPerformanceTrends(id, 10);
        setPerformanceTrends(trendsData);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching player data:', err);
        setError('Failed to load player data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchPlayerData();
  }, [id]);
  
  if (loading) {
    return <div className="loading">Loading player data...</div>;
  }
  
  if (error) {
    return <div className="error-message">{error}</div>;
  }
  
  if (!player) {
    return <div className="not-found">Player not found</div>;
  }
  
  // Prepare batting performance chart data
  const battingChartData = performanceTrends?.batting_trends ? {
    labels: performanceTrends.batting_trends.map(item => item.match_date),
    datasets: [
      {
        label: 'Runs',
        data: performanceTrends.batting_trends.map(item => item.runs),
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        yAxisID: 'y',
      },
      {
        label: 'Strike Rate',
        data: performanceTrends.batting_trends.map(item => item.strike_rate),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        yAxisID: 'y1',
      }
    ],
  } : null;
  
  const battingChartOptions = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    stacked: false,
    plugins: {
      title: {
        display: true,
        text: 'Batting Performance Trends',
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Runs'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
        title: {
          display: true,
          text: 'Strike Rate'
        }
      },
    },
  };
  
  // Prepare bowling performance chart data
  const bowlingChartData = performanceTrends?.bowling_trends ? {
    labels: performanceTrends.bowling_trends.map(item => item.match_date),
    datasets: [
      {
        label: 'Wickets',
        data: performanceTrends.bowling_trends.map(item => item.wickets),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        yAxisID: 'y',
      },
      {
        label: 'Economy',
        data: performanceTrends.bowling_trends.map(item => item.economy),
        borderColor: 'rgb(255, 159, 64)',
        backgroundColor: 'rgba(255, 159, 64, 0.5)',
        yAxisID: 'y1',
      }
    ],
  } : null;
  
  const bowlingChartOptions = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    stacked: false,
    plugins: {
      title: {
        display: true,
        text: 'Bowling Performance Trends',
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Wickets'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
        title: {
          display: true,
          text: 'Economy'
        }
      },
    },
  };
  
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>{player.name}</h1>
        <Link to="/players" className="btn btn-secondary">Back to Players</Link>
      </div>
      
      {/* Player Information */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Player Information</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p><strong>Role:</strong> {player.role}</p>
            <p><strong>Batting Style:</strong> {player.batting_style}</p>
            <p><strong>Bowling Style:</strong> {player.bowling_style || 'N/A'}</p>
            <p><strong>Date of Birth:</strong> {player.date_of_birth}</p>
          </div>
          <div>
            <p><strong>Nationality:</strong> {player.nationality}</p>
            <p><strong>Matches Played:</strong> {player.matches_played}</p>
            <p><strong>Debut Year:</strong> {player.debut_year}</p>
            <p><strong>Team:</strong> {player.team_name || 'Unknown'}</p>
          </div>
        </div>
      </div>
      
      {/* Batting Stats */}
      {player.batting_stats && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Batting Statistics</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            <div className="stat-card">
              <h3>Matches</h3>
              <div className="stat-value">{player.batting_stats.matches}</div>
            </div>
            <div className="stat-card">
              <h3>Runs</h3>
              <div className="stat-value">{player.batting_stats.runs}</div>
            </div>
            <div className="stat-card">
              <h3>Average</h3>
              <div className="stat-value">{player.batting_stats.average}</div>
            </div>
            <div className="stat-card">
              <h3>Strike Rate</h3>
              <div className="stat-value">{player.batting_stats.strike_rate}</div>
            </div>
            <div className="stat-card">
              <h3>50s / 100s</h3>
              <div className="stat-value">{player.batting_stats.fifties} / {player.batting_stats.hundreds}</div>
            </div>
            <div className="stat-card">
              <h3>Highest Score</h3>
              <div className="stat-value">{player.batting_stats.highest_score}</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Bowling Stats */}
      {player.bowling_stats && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Bowling Statistics</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            <div className="stat-card">
              <h3>Matches</h3>
              <div className="stat-value">{player.bowling_stats.matches}</div>
            </div>
            <div className="stat-card">
              <h3>Wickets</h3>
              <div className="stat-value">{player.bowling_stats.wickets}</div>
            </div>
            <div className="stat-card">
              <h3>Economy</h3>
              <div className="stat-value">{player.bowling_stats.economy}</div>
            </div>
            <div className="stat-card">
              <h3>Average</h3>
              <div className="stat-value">{player.bowling_stats.average}</div>
            </div>
            <div className="stat-card">
              <h3>Strike Rate</h3>
              <div className="stat-value">{player.bowling_stats.strike_rate}</div>
            </div>
            <div className="stat-card">
              <h3>Best Bowling</h3>
              <div className="stat-value">{player.bowling_stats.best_bowling}</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Performance Trends */}
      {battingChartData && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Batting Performance</h2>
          </div>
          <Line options={battingChartOptions} data={battingChartData} height={100} />
        </div>
      )}
      
      {bowlingChartData && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Bowling Performance</h2>
          </div>
          <Line options={bowlingChartOptions} data={bowlingChartData} height={100} />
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
            {playerMatches.length > 0 ? (
              playerMatches.map(match => (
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

export default PlayerDetails;
