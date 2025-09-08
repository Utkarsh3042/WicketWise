from flask import Blueprint, request, jsonify
from bson import ObjectId
import pandas as pd
import numpy as np
from collections import defaultdict

def register_analytics_routes(app, db):
    @app.route('/api/analytics/performance_trends/<player_id>', methods=['GET'])
    def player_performance_trends(player_id):
        """Get performance trends for a player over time"""
        try:
            # Time period - last n matches (default 10)
            num_matches = int(request.args.get('matches', 10))
            
            # In a real system, we would query the database to get the player's performances over time
            # For the prototype, we'll generate sample data
            
            # Sample data - in a real system would be queried from database
            dates = pd.date_range(end=pd.Timestamp.now(), periods=num_matches, freq='5D')
            
            # Generate random performance data for batting
            batting_data = []
            for i in range(num_matches):
                batting_data.append({
                    'match_date': dates[i].strftime('%Y-%m-%d'),
                    'runs': np.random.randint(0, 85),
                    'balls_faced': np.random.randint(10, 60),
                    'fours': np.random.randint(0, 10),
                    'sixes': np.random.randint(0, 6)
                })
                # Calculate strike rate
                batting_data[i]['strike_rate'] = round(batting_data[i]['runs'] * 100 / batting_data[i]['balls_faced'], 2) if batting_data[i]['balls_faced'] > 0 else 0
            
            # Generate random performance data for bowling
            bowling_data = []
            for i in range(num_matches):
                wickets = np.random.randint(0, 5)
                overs = np.random.randint(2, 5)
                balls = overs * 6 + np.random.randint(0, 6)
                runs_conceded = np.random.randint(15, 50)
                
                bowling_data.append({
                    'match_date': dates[i].strftime('%Y-%m-%d'),
                    'wickets': wickets,
                    'overs': overs,
                    'balls': balls,
                    'runs_conceded': runs_conceded,
                    'economy': round(runs_conceded / overs, 2) if overs > 0 else 0
                })
            
            return jsonify({
                'player_id': player_id,
                'batting_trends': batting_data,
                'bowling_trends': bowling_data
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    @app.route('/api/analytics/team_performance/<team_id>', methods=['GET'])
    def team_performance_analysis(team_id):
        """Get comprehensive team performance analytics"""
        try:
            # In a real system, this would analyze match data from the database
            # For the prototype, we'll generate sample data
            
            # Sample win-loss record over last 20 matches
            win_loss = {
                'won': 12,
                'lost': 7,
                'tied': 1,
                'win_percentage': 60.0
            }
            
            # Sample batting performance
            batting_perf = {
                'avg_score': 165.8,
                'highest_score': 223,
                'lowest_score': 98,
                'avg_run_rate': 8.32,
                'avg_wickets_lost': 6.4
            }
            
            # Sample bowling performance
            bowling_perf = {
                'avg_economy': 7.85,
                'avg_wickets_taken': 7.2,
                'avg_opposition_score': 152.3,
                'best_bowling_figures': '5/21'
            }
            
            # Sample player contributions
            player_contributions = [
                {'player_id': '5f9b3a5c8f4b1e3a7c6d9e2f', 'name': 'Virat Kohli', 'runs': 345, 'wickets': 0, 'contribution_percent': 18.5},
                {'player_id': '5f9b3a5c8f4b1e3a7c6d9e30', 'name': 'Jasprit Bumrah', 'runs': 12, 'wickets': 16, 'contribution_percent': 15.2},
                {'player_id': '5f9b3a5c8f4b1e3a7c6d9e31', 'name': 'Hardik Pandya', 'runs': 185, 'wickets': 10, 'contribution_percent': 14.8},
            ]
            
            return jsonify({
                'team_id': team_id,
                'win_loss_record': win_loss,
                'batting_performance': batting_perf,
                'bowling_performance': bowling_perf,
                'key_player_contributions': player_contributions
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/analytics/match_predictions', methods=['POST'])
    def match_prediction():
        """Predict match outcome based on team compositions and historical data"""
        try:
            data = request.json
            if not data or 'team1_id' not in data or 'team2_id' not in data:
                return jsonify({'error': 'Missing team information'}), 400
            
            team1_id = data['team1_id']
            team2_id = data['team2_id']
            venue = data.get('venue', 'Unknown')
            
            # In a real system, this would use ML models trained on historical data
            # For the prototype, we'll generate a simple prediction
            
            # Random probability for demo purposes
            team1_win_prob = round(np.random.uniform(0.3, 0.7), 2)
            team2_win_prob = round(1 - team1_win_prob, 2)
            
            # Key factors that would influence the prediction
            key_factors = [
                'Historical head-to-head record',
                'Team performance at the venue',
                'Current form of key players',
                'Pitch conditions',
                'Weather conditions'
            ]
            
            return jsonify({
                'team1_id': team1_id,
                'team2_id': team2_id,
                'venue': venue,
                'prediction': {
                    'team1_win_probability': team1_win_prob,
                    'team2_win_probability': team2_win_prob,
                    'key_factors': key_factors
                }
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/analytics/match-prediction', methods=['GET'])
    def match_prediction_get():
        """Predict match outcome based on team compositions and historical data (GET version)"""
        try:
            team1_id = request.args.get('team1')
            team2_id = request.args.get('team2')
            venue = request.args.get('venue', 'Unknown')
            
            if not team1_id or not team2_id:
                return jsonify({'error': 'Missing team information'}), 400
            
            # For the prototype, we'll generate sample data instead of accessing the database
            # This avoids potential database connection issues
            team1 = {
                '_id': team1_id,
                'name': 'Team A',
                'country': 'Country A',
                'icc_ranking': 2
            }
            
            team2 = {
                '_id': team2_id,
                'name': 'Team B',
                'country': 'Country B',
                'icc_ranking': 4
            }
            
            # Random probability for demo purposes
            team1_win_prob = round(np.random.uniform(0.3, 0.7), 2)
            team2_win_prob = round(1 - team1_win_prob, 2)
            
            # Key factors that would influence the prediction
            key_factors = [
                'Historical head-to-head record favors ' + (team1['name'] if team1_win_prob > team2_win_prob else team2['name']),
                f"Recent form analysis gives {team1['name']} a {team1_win_prob*100:.1f}% chance",
                f"Player matchups favor {team2['name'] if team2_win_prob > 0.4 else team1['name']}",
                f"Venue conditions at {venue} suit {team1['name'] if team1_win_prob > team2_win_prob else team2['name']}",
                'Historical performance in similar conditions'
            ]
            
            return jsonify({
                'team1': team1,
                'team2': team2,
                'venue': venue,
                'prediction': {
                    'team1_win_probability': team1_win_prob,
                    'team2_win_probability': team2_win_prob,
                    'key_factors': key_factors
                }
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/analytics/head_to_head', methods=['GET'])
    def head_to_head():
        """Get head-to-head statistics between two teams or players"""
        try:
            entity_type = request.args.get('type', 'team')  # 'team' or 'player'
            entity1_id = request.args.get('entity1_id')
            entity2_id = request.args.get('entity2_id')
            
            if not entity1_id or not entity2_id:
                return jsonify({'error': 'Missing entity IDs'}), 400
            
            # In a real system, we would query the database for head-to-head stats
            # For the prototype, we'll generate sample data
            
            if entity_type == 'team':
                # Sample team head-to-head data
                h2h_data = {
                    'total_matches': 25,
                    'team1_wins': 12,
                    'team2_wins': 10,
                    'tied': 1,
                    'no_result': 2,
                    'highest_team1_score': 234,
                    'highest_team2_score': 226,
                    'recent_encounters': [
                        {'date': '2025-06-15', 'winner': entity1_id, 'margin': '45 runs'},
                        {'date': '2025-03-22', 'winner': entity2_id, 'margin': '6 wickets'},
                        {'date': '2024-11-11', 'winner': entity1_id, 'margin': '12 runs'},
                    ]
                }
            else:  # player
                # Sample player head-to-head data
                h2h_data = {
                    'total_encounters': 15,
                    'batsman_vs_bowler': {
                        'runs': 87,
                        'balls': 62,
                        'dismissals': 6,
                        'strike_rate': 140.32,
                        'dot_ball_percentage': 32.3
                    },
                    'key_moments': [
                        {'match_id': '5f9b3a5c8f4b1e3a7c6d9e40', 'date': '2025-06-15', 'description': '3 sixes in an over'},
                        {'match_id': '5f9b3a5c8f4b1e3a7c6d9e41', 'date': '2025-03-22', 'description': 'Crucial wicket in final over'}
                    ]
                }
            
            return jsonify({
                'entity_type': entity_type,
                'entity1_id': entity1_id,
                'entity2_id': entity2_id,
                'head_to_head_stats': h2h_data
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/analytics/head-to-head', methods=['GET'])
    def head_to_head_alt():
        """Get head-to-head statistics between two teams or players with alternate URL format"""
        try:
            entity_type = request.args.get('entity_type', 'team')  # 'team' or 'player'
            entity1_id = request.args.get('entity1')
            entity2_id = request.args.get('entity2')
            
            if not entity1_id or not entity2_id:
                return jsonify({'error': 'Missing entity IDs'}), 400
            
            # For the prototype, we'll generate sample data instead of accessing the database
            # This avoids potential database connection issues
            if entity_type == 'team':
                # Sample team data
                entity1 = {
                    '_id': entity1_id,
                    'name': 'Team A',
                    'country': 'Country A',
                    'icc_ranking': 2
                }
                entity2 = {
                    '_id': entity2_id,
                    'name': 'Team B',
                    'country': 'Country B',
                    'icc_ranking': 4
                }
                
                # Sample team head-to-head data
                h2h_data = {
                    'total_matches': 25,
                    'team1_wins': 12,
                    'team2_wins': 10,
                    'tied': 1,
                    'no_result': 2,
                    'highest_team1_score': 234,
                    'highest_team2_score': 226,
                    'recent_encounters': [
                        {'date': '2025-06-15', 'winner': entity1['name'], 'margin': '45 runs'},
                        {'date': '2025-03-22', 'winner': entity2['name'], 'margin': '6 wickets'},
                        {'date': '2024-11-11', 'winner': entity1['name'], 'margin': '12 runs'},
                    ]
                }
            else:  # player
                # Sample player data
                entity1 = {
                    '_id': entity1_id,
                    'name': 'Player A',
                    'role': 'Batsman',
                    'team_id': 'team123'
                }
                entity2 = {
                    '_id': entity2_id,
                    'name': 'Player B',
                    'role': 'Bowler',
                    'team_id': 'team456'
                }
                
                # Sample player head-to-head data
                h2h_data = {
                    'total_encounters': 15,
                    'batsman_vs_bowler': {
                        'runs': 87,
                        'balls': 62,
                        'dismissals': 6,
                        'strike_rate': 140.32,
                        'dot_ball_percentage': 32.3
                    },
                    'key_moments': [
                        {'date': '2025-06-15', 'description': f"{entity1['name']} hit 3 sixes against {entity2['name']} in one over"},
                        {'date': '2025-03-22', 'description': f"{entity2['name']} dismissed {entity1['name']} in a crucial moment"},
                        {'date': '2024-11-11', 'description': f"{entity1['name']} scored 45 runs off {entity2['name']}'s bowling"}
                    ]
                }
            
            if not entity1 or not entity2:
                return jsonify({'error': 'One or both entities not found'}), 404
            
            return jsonify({
                'entity_type': entity_type,
                'entity1': entity1,
                'entity2': entity2,
                'head_to_head_stats': h2h_data
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
