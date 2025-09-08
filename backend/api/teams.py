from flask import Blueprint, jsonify
from .utils import serialize_doc

def register_team_routes(app, db):
    @app.route('/api/teams', methods=['GET'])
    def get_teams():
        teams = list(db.teams.find())
        teams = serialize_doc(teams)  # Convert ObjectIds to strings
        return jsonify(teams)

    @app.route('/api/teams/<team_id>', methods=['GET'])
    def get_team(team_id):
        """Retrieve a single team with detailed information"""
        try:
            team = db.teams.find_one({'_id': ObjectId(team_id)})
            if team:
                team['_id'] = str(team['_id'])
                
                # Get team statistics
                team_stats = calculate_team_stats(db, team_id)
                team['statistics'] = team_stats
                
                # Get team players
                players = list(db.players.find({'team_id': ObjectId(team_id)}))
                for player in players:
                    player['_id'] = str(player['_id'])
                    player['team_id'] = str(player['team_id'])
                
                team['players'] = players
                
                return jsonify(team)
            return jsonify({'error': 'Team not found'}), 404
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/teams/<team_id>/matches', methods=['GET'])
    def get_team_matches(team_id):
        """Get matches played by a specific team"""
        try:
            page = int(request.args.get('page', 1))
            per_page = int(request.args.get('per_page', 10))
            
            # Find matches where this team participated
            matches = list(db.matches.find({
                '$or': [
                    {'team1.team_id': ObjectId(team_id)},
                    {'team2.team_id': ObjectId(team_id)}
                ]
            }).skip((page - 1) * per_page).limit(per_page))
            
            # Count total matches for pagination
            total_matches = db.matches.count_documents({
                '$or': [
                    {'team1.team_id': ObjectId(team_id)},
                    {'team2.team_id': ObjectId(team_id)}
                ]
            })
            
            # Convert ObjectIds to strings
            for match in matches:
                match['_id'] = str(match['_id'])
                if 'team1' in match and 'team_id' in match['team1']:
                    match['team1']['team_id'] = str(match['team1']['team_id'])
                if 'team2' in match and 'team_id' in match['team2']:
                    match['team2']['team_id'] = str(match['team2']['team_id'])
            
            return jsonify({
                'matches': matches,
                'total': total_matches,
                'page': page,
                'per_page': per_page,
                'pages': (total_matches + per_page - 1) // per_page
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500

def calculate_team_stats(db, team_id):
    """Calculate team statistics"""
    # In a real system, this would query match data to calculate stats
    # For prototype, we'll return hardcoded stats
    
    # Sample pipeline that would be used in a real system:
    # pipeline = [
    #     {'$match': {'$or': [
    #         {'team1.team_id': ObjectId(team_id)},
    #         {'team2.team_id': ObjectId(team_id)}
    #     ]}},
    #     {'$project': {
    #         'won': {'$cond': [{'$eq': ['$winner.team_id', ObjectId(team_id)]}, 1, 0]}
    #     }},
    #     {'$group': {
    #         '_id': None,
    #         'matches_played': {'$sum': 1},
    #         'matches_won': {'$sum': '$won'}
    #     }}
    # ]
    # stats = list(db.matches.aggregate(pipeline))
    
    # Placeholder data for prototype
    return {
        'matches_played': 120,
        'matches_won': 72,
        'matches_lost': 45,
        'matches_drawn': 3,
        'win_percentage': 60.0,
        'highest_team_score': 234,
        'lowest_team_score': 87,
        'most_runs_by_player': {
            'player_id': '5f9b3a5c8f4b1e3a7c6d9e2f',
            'player_name': 'Rohit Sharma',
            'runs': 3450
        },
        'most_wickets_by_player': {
            'player_id': '5f9b3a5c8f4b1e3a7c6d9e30',
            'player_name': 'Jasprit Bumrah',
            'wickets': 112
        }
    }
