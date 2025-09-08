import React, { useState, useEffect } from 'react';
import { getTeams, getPlayers, getMatchPredictions, getHeadToHead } from '../services/api';

// Chart imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState('prediction');
  const [prediction, setPrediction] = useState(null);
  const [headToHead, setHeadToHead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Form states
  const [predictionFormData, setPredictionFormData] = useState({
    team1: '',
    team2: '',
    venue: ''
  });
  
  const [h2hFormData, setH2hFormData] = useState({
    entityType: 'team',
    entity1: '',
    entity2: ''
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        
        // Get teams for dropdowns
        const teamsData = await getTeams();
        setTeams(teamsData || []);
        
        // Get players for dropdowns
        const playersData = await getPlayers(1, 100);
        setPlayers(playersData.players || []);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setError('Failed to load data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchInitialData();
  }, []);

  const handlePredictionFormChange = (e) => {
    const { name, value } = e.target;
    setPredictionFormData({
      ...predictionFormData,
      [name]: value
    });
  };
  
  const handleH2hFormChange = (e) => {
    const { name, value } = e.target;
    setH2hFormData({
      ...h2hFormData,
      [name]: value
    });
  };
  
  const submitPrediction = async (e) => {
    e.preventDefault();
    if (!predictionFormData.team1 || !predictionFormData.team2) {
      alert('Please select both teams for prediction');
      return;
    }
    
    try {
      setLoading(true);
      const data = await getMatchPredictions(
        predictionFormData.team1, 
        predictionFormData.team2,
        predictionFormData.venue
      );
      setPrediction(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching prediction:', err);
      setError('Failed to get match prediction. Please try again later.');
      setLoading(false);
    }
  };
  
  const submitHeadToHead = async (e) => {
    e.preventDefault();
    if (!h2hFormData.entity1 || !h2hFormData.entity2) {
      alert('Please select both entities for head-to-head comparison');
      return;
    }
    
    try {
      setLoading(true);
      const data = await getHeadToHead(
        h2hFormData.entityType,
        h2hFormData.entity1,
        h2hFormData.entity2
      );
      setHeadToHead(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching head-to-head data:', err);
      setError('Failed to get head-to-head comparison. Please try again later.');
      setLoading(false);
    }
  };

  // Prediction chart data
  const predictionChartData = prediction ? {
    labels: ['Win Probability'],
    datasets: [
      {
        label: getTeamName(predictionFormData.team1),
        data: [prediction.prediction.team1_win_probability * 100],
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
      {
        label: getTeamName(predictionFormData.team2),
        data: [prediction.prediction.team2_win_probability * 100],
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
    ],
  } : null;
  
  // Head to head chart data for teams
  const h2hTeamChartData = headToHead && h2hFormData.entityType === 'team' ? {
    labels: ['Wins', 'Losses', 'Tied/No Result'],
    datasets: [
      {
        data: [
          headToHead.head_to_head_stats.team1_wins,
          headToHead.head_to_head_stats.team2_wins,
          headToHead.head_to_head_stats.tied + headToHead.head_to_head_stats.no_result
        ],
        backgroundColor: [
          'rgba(53, 162, 235, 0.5)',
          'rgba(255, 99, 132, 0.5)',
          'rgba(201, 203, 207, 0.5)'
        ],
        borderColor: [
          'rgb(53, 162, 235)',
          'rgb(255, 99, 132)',
          'rgb(201, 203, 207)'
        ],
        borderWidth: 1
      }
    ]
  } : null;
  
  // Head to head chart data for players
  const h2hPlayerChartData = headToHead && h2hFormData.entityType === 'player' && headToHead.head_to_head_stats.batsman_vs_bowler ? {
    labels: ['Runs Scored', 'Dot Balls', 'Dismissals'],
    datasets: [
      {
        data: [
          headToHead.head_to_head_stats.batsman_vs_bowler.runs,
          Math.round(headToHead.head_to_head_stats.batsman_vs_bowler.balls * headToHead.head_to_head_stats.batsman_vs_bowler.dot_ball_percentage / 100),
          headToHead.head_to_head_stats.batsman_vs_bowler.dismissals
        ],
        backgroundColor: [
          'rgba(53, 162, 235, 0.5)',
          'rgba(201, 203, 207, 0.5)',
          'rgba(255, 99, 132, 0.5)'
        ],
        borderColor: [
          'rgb(53, 162, 235)',
          'rgb(201, 203, 207)',
          'rgb(255, 99, 132)'
        ],
        borderWidth: 1
      }
    ]
  } : null;

  function getTeamName(teamId) {
    const team = teams.find(t => t._id === teamId);
    return team ? team.name : 'Unknown Team';
  }
  
  function getPlayerName(playerId) {
    const player = players.find(p => p._id === playerId);
    return player ? player.name : 'Unknown Player';
  }

  if (loading && !teams.length) {
    return <div className="loading">Loading analytics data...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <h1>Cricket Analytics</h1>
      
      {/* Analysis Type Selection */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h2 className="card-title">Select Analysis Type</h2>
        </div>
        <div style={{ display: 'flex', gap: '10px', padding: '15px' }}>
          <button 
            className={`btn ${selectedAnalysis === 'prediction' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedAnalysis('prediction')}
          >
            Match Prediction
          </button>
          <button 
            className={`btn ${selectedAnalysis === 'headtohead' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedAnalysis('headtohead')}
          >
            Head-to-Head Analysis
          </button>
        </div>
      </div>
      
      {/* Match Prediction Form */}
      {selectedAnalysis === 'prediction' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Match Prediction</h2>
          </div>
          <div style={{ padding: '20px' }}>
            <form onSubmit={submitPrediction}>
              <div className="form-group">
                <label htmlFor="team1" className="form-label">Team 1:</label>
                <select 
                  id="team1" 
                  name="team1" 
                  className="form-input"
                  value={predictionFormData.team1}
                  onChange={handlePredictionFormChange}
                  required
                >
                  <option value="">Select Team 1</option>
                  {teams.map(team => (
                    <option key={team._id} value={team._id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="team2" className="form-label">Team 2:</label>
                <select 
                  id="team2" 
                  name="team2" 
                  className="form-input"
                  value={predictionFormData.team2}
                  onChange={handlePredictionFormChange}
                  required
                >
                  <option value="">Select Team 2</option>
                  {teams.map(team => (
                    <option key={team._id} value={team._id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="venue" className="form-label">Venue (Optional):</label>
                <input 
                  type="text" 
                  id="venue" 
                  name="venue" 
                  className="form-input"
                  value={predictionFormData.venue}
                  onChange={handlePredictionFormChange}
                  placeholder="e.g. Wankhede Stadium"
                />
              </div>
              
              <button type="submit" className="btn btn-primary">
                Generate Prediction
              </button>
            </form>
            
            {/* Prediction Results */}
            {prediction && (
              <div style={{ marginTop: '30px' }}>
                <h3>Match Prediction Results</h3>
                
                <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                  <Bar 
                    data={predictionChartData}
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                        title: {
                          display: true,
                          text: 'Win Probability (%)',
                        },
                      },
                      scales: {
                        x: {
                          min: 0,
                          max: 100
                        }
                      }
                    }}
                  />
                </div>
                
                <div style={{ marginTop: '20px' }}>
                  <h4>Key Factors</h4>
                  <ul>
                    {prediction.prediction.key_factors.map((factor, index) => (
                      <li key={index}>{factor}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Head-to-Head Analysis Form */}
      {selectedAnalysis === 'headtohead' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Head-to-Head Analysis</h2>
          </div>
          <div style={{ padding: '20px' }}>
            <form onSubmit={submitHeadToHead}>
              <div className="form-group">
                <label htmlFor="entityType" className="form-label">Type:</label>
                <select 
                  id="entityType" 
                  name="entityType" 
                  className="form-input"
                  value={h2hFormData.entityType}
                  onChange={handleH2hFormChange}
                  required
                >
                  <option value="team">Team vs Team</option>
                  <option value="player">Player vs Player</option>
                </select>
              </div>
              
              {h2hFormData.entityType === 'team' ? (
                <>
                  <div className="form-group">
                    <label htmlFor="entity1" className="form-label">Team 1:</label>
                    <select 
                      id="entity1" 
                      name="entity1" 
                      className="form-input"
                      value={h2hFormData.entity1}
                      onChange={handleH2hFormChange}
                      required
                    >
                      <option value="">Select Team 1</option>
                      {teams.map(team => (
                        <option key={team._id} value={team._id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="entity2" className="form-label">Team 2:</label>
                    <select 
                      id="entity2" 
                      name="entity2" 
                      className="form-input"
                      value={h2hFormData.entity2}
                      onChange={handleH2hFormChange}
                      required
                    >
                      <option value="">Select Team 2</option>
                      {teams.map(team => (
                        <option key={team._id} value={team._id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="entity1" className="form-label">Player 1:</label>
                    <select 
                      id="entity1" 
                      name="entity1" 
                      className="form-input"
                      value={h2hFormData.entity1}
                      onChange={handleH2hFormChange}
                      required
                    >
                      <option value="">Select Player 1</option>
                      {players.map(player => (
                        <option key={player._id} value={player._id}>
                          {player.name} ({player.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="entity2" className="form-label">Player 2:</label>
                    <select 
                      id="entity2" 
                      name="entity2" 
                      className="form-input"
                      value={h2hFormData.entity2}
                      onChange={handleH2hFormChange}
                      required
                    >
                      <option value="">Select Player 2</option>
                      {players.map(player => (
                        <option key={player._id} value={player._id}>
                          {player.name} ({player.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              
              <button type="submit" className="btn btn-primary">
                Show Head-to-Head Analysis
              </button>
            </form>
            
            {/* Head-to-Head Results - Teams */}
            {headToHead && h2hFormData.entityType === 'team' && (
              <div style={{ marginTop: '30px' }}>
                <h3>Head-to-Head Analysis: Teams</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ width: '45%' }}>
                    <Pie 
                      data={h2hTeamChartData}
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'bottom',
                          },
                          title: {
                            display: true,
                            text: 'Match Results Distribution',
                          },
                        }
                      }}
                    />
                  </div>
                  
                  <div style={{ width: '50%' }}>
                    <h4>Head-to-Head Statistics</h4>
                    <table className="table">
                      <tbody>
                        <tr>
                          <td><strong>Total Matches</strong></td>
                          <td>{headToHead.head_to_head_stats.total_matches}</td>
                        </tr>
                        <tr>
                          <td><strong>{getTeamName(h2hFormData.entity1)} wins</strong></td>
                          <td>{headToHead.head_to_head_stats.team1_wins}</td>
                        </tr>
                        <tr>
                          <td><strong>{getTeamName(h2hFormData.entity2)} wins</strong></td>
                          <td>{headToHead.head_to_head_stats.team2_wins}</td>
                        </tr>
                        <tr>
                          <td><strong>Tied/No Result</strong></td>
                          <td>{headToHead.head_to_head_stats.tied + headToHead.head_to_head_stats.no_result}</td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <h4>Highest Scores</h4>
                    <p><strong>{getTeamName(h2hFormData.entity1)}:</strong> {headToHead.head_to_head_stats.highest_team1_score}</p>
                    <p><strong>{getTeamName(h2hFormData.entity2)}:</strong> {headToHead.head_to_head_stats.highest_team2_score}</p>
                    
                    <h4>Recent Encounters</h4>
                    <ul>
                      {headToHead.head_to_head_stats.recent_encounters.map((encounter, index) => (
                        <li key={index}>
                          {encounter.date}: {encounter.winner} won by {encounter.margin}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            
            {/* Head-to-Head Results - Players */}
            {headToHead && h2hFormData.entityType === 'player' && (
              <div style={{ marginTop: '30px' }}>
                <h3>Head-to-Head Analysis: Players</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ width: '45%' }}>
                    <Pie 
                      data={h2hPlayerChartData}
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'bottom',
                          },
                          title: {
                            display: true,
                            text: 'Batsman vs Bowler Statistics',
                          },
                        }
                      }}
                    />
                  </div>
                  
                  <div style={{ width: '50%' }}>
                    <h4>Batting vs Bowling Statistics</h4>
                    <table className="table">
                      <tbody>
                        <tr>
                          <td><strong>Total Encounters</strong></td>
                          <td>{headToHead.head_to_head_stats.total_encounters}</td>
                        </tr>
                        <tr>
                          <td><strong>Runs Scored</strong></td>
                          <td>{headToHead.head_to_head_stats.batsman_vs_bowler.runs}</td>
                        </tr>
                        <tr>
                          <td><strong>Balls Faced</strong></td>
                          <td>{headToHead.head_to_head_stats.batsman_vs_bowler.balls}</td>
                        </tr>
                        <tr>
                          <td><strong>Dismissals</strong></td>
                          <td>{headToHead.head_to_head_stats.batsman_vs_bowler.dismissals}</td>
                        </tr>
                        <tr>
                          <td><strong>Strike Rate</strong></td>
                          <td>{headToHead.head_to_head_stats.batsman_vs_bowler.strike_rate}</td>
                        </tr>
                        <tr>
                          <td><strong>Dot Ball %</strong></td>
                          <td>{headToHead.head_to_head_stats.batsman_vs_bowler.dot_ball_percentage}%</td>
                        </tr>
                      </tbody>
                    </table>
                    
                    <h4>Key Moments</h4>
                    <ul>
                      {headToHead.head_to_head_stats.key_moments.map((moment, index) => (
                        <li key={index}>
                          {moment.date}: {moment.description}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;