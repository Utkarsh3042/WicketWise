import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMatchById } from '../services/api';

const MatchDetails = () => {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTab, setCurrentTab] = useState('summary');

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        setLoading(true);
        const data = await getMatchById(id);
        setMatch(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching match:', err);
        setError('Failed to load match details. Please try again later.');
        setLoading(false);
      }
    };

    fetchMatch();
  }, [id]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Function to render ball-by-ball data
  const renderBallByBallTable = (innings) => {
    if (!match.balls) return <p>No ball-by-ball data available</p>;
    
    const inningsBalls = match.balls.filter(ball => ball.innings === innings);
    
    if (inningsBalls.length === 0) {
      return <p>No data available for this innings</p>;
    }
    
    return (
      <table className="table">
        <thead>
          <tr>
            <th>Over.Ball</th>
            <th>Batsman</th>
            <th>Bowler</th>
            <th>Outcome</th>
            <th>Runs</th>
          </tr>
        </thead>
        <tbody>
          {inningsBalls.map((ball, index) => (
            <tr key={index}>
              <td>{ball.over}.{ball.ball}</td>
              <td>{ball.batsman_name || 'Unknown'}</td>
              <td>{ball.bowler_name || 'Unknown'}</td>
              <td>{ball.outcome}</td>
              <td>{ball.runs !== undefined ? ball.runs : (ball.extras_type ? '1 (extra)' : '0')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  // Function to compute innings summary
  const computeInningsSummary = (innings) => {
    if (!match.balls) return null;
    
    const inningsBalls = match.balls.filter(ball => ball.innings === innings);
    if (inningsBalls.length === 0) return null;
    
    let totalRuns = 0;
    let wickets = 0;
    let overs = 0;
    let balls = 0;
    
    inningsBalls.forEach(ball => {
      if (ball.runs !== undefined) totalRuns += ball.runs;
      if (ball.extras) totalRuns += 1;  // Add extra runs
      if (ball.wicket_type) wickets += 1;
      
      // Count legal deliveries for overs calculation
      if (!ball.extras_type || ball.extras_type === 'no ball') {
        balls += 1;
      }
    });
    
    overs = Math.floor(balls / 6) + (balls % 6) / 10;
    
    return {
      totalRuns,
      wickets,
      overs: overs.toFixed(1),
      runRate: (totalRuns / (Math.floor(balls / 6) + (balls % 6) / 6)).toFixed(2)
    };
  };

  if (loading) {
    return <div className="loading">Loading match details...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!match) {
    return <div className="not-found">Match not found</div>;
  }

  const innings1Summary = computeInningsSummary(1);
  const innings2Summary = computeInningsSummary(2);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Match Details</h1>
        <Link to="/matches" className="btn btn-secondary">Back to Matches</Link>
      </div>
      
      {/* Match Overview */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Match Overview</h2>
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <h3>{match.team1?.name}</h3>
              <Link to={`/teams/${match.team1?.team_id}`}>View Team</Link>
            </div>
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <h3>VS</h3>
              <p><strong>Date:</strong> {formatDate(match.date)}</p>
              <p><strong>Venue:</strong> {match.venue}</p>
              <p><strong>Format:</strong> {match.format}</p>
            </div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <h3>{match.team2?.name}</h3>
              <Link to={`/teams/${match.team2?.team_id}`}>View Team</Link>
            </div>
          </div>
          
          {match.toss && (
            <div style={{ textAlign: 'center', margin: '20px 0' }}>
              <p><strong>Toss:</strong> {match.toss.winner} won and elected to {match.toss.decision}</p>
            </div>
          )}
          
          {match.result && (
            <div style={{ textAlign: 'center', margin: '20px 0', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
              <h3>Result</h3>
              {match.result.winner ? (
                <p><strong>{match.result.winner}</strong> won by {match.result.margin}</p>
              ) : (
                <p>{match.result.status}</p>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Scorecard Tabs */}
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <h2 className="card-title">Scorecard</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className={`btn ${currentTab === 'summary' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCurrentTab('summary')}
            >
              Summary
            </button>
            <button 
              className={`btn ${currentTab === 'innings1' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCurrentTab('innings1')}
            >
              1st Innings
            </button>
            <button 
              className={`btn ${currentTab === 'innings2' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCurrentTab('innings2')}
            >
              2nd Innings
            </button>
          </div>
        </div>
        
        <div style={{ padding: '20px' }}>
          {currentTab === 'summary' && (
            <div>
              <h3>Match Summary</h3>
              
              {innings1Summary && (
                <div style={{ margin: '20px 0', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                  <h4>{match.team1.name} Innings</h4>
                  <p><strong>Score:</strong> {innings1Summary.totalRuns}/{innings1Summary.wickets}</p>
                  <p><strong>Overs:</strong> {innings1Summary.overs}</p>
                  <p><strong>Run Rate:</strong> {innings1Summary.runRate}</p>
                </div>
              )}
              
              {innings2Summary && (
                <div style={{ margin: '20px 0', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                  <h4>{match.team2.name} Innings</h4>
                  <p><strong>Score:</strong> {innings2Summary.totalRuns}/{innings2Summary.wickets}</p>
                  <p><strong>Overs:</strong> {innings2Summary.overs}</p>
                  <p><strong>Run Rate:</strong> {innings2Summary.runRate}</p>
                  {innings2Summary.target && (
                    <p><strong>Target:</strong> {innings2Summary.target}</p>
                  )}
                </div>
              )}
            </div>
          )}
          
          {currentTab === 'innings1' && (
            <div>
              <h3>{match.team1?.name} Innings</h3>
              {renderBallByBallTable(1)}
            </div>
          )}
          
          {currentTab === 'innings2' && (
            <div>
              <h3>{match.team2?.name} Innings</h3>
              {renderBallByBallTable(2)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchDetails;