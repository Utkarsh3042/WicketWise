from flask import Blueprint, request, jsonify
from bson import ObjectId
from .utils import serialize_doc

def register_player_routes(app, db):
    @app.route('/api/players', methods=['GET'])
    def get_players():
        """Retrieve all players with pagination and filters"""
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        
        # Apply filters if provided
        filters = {}
        if request.args.get('team'):
            filters['team'] = request.args.get('team')
        if request.args.get('role'):
            filters['role'] = request.args.get('role')
            
        # Query with pagination
        players = list(db.players.find(filters)
                      .skip((page - 1) * per_page)
                      .limit(per_page))
        
        # Count total players for pagination
        total_players = db.players.count_documents(filters)
        
        players = serialize_doc(players)  # <-- Serialize ObjectIds
        
        return jsonify({
            'players': players,
            'total': total_players,
            'page': page,
            'per_page': per_page,
            'pages': (total_players + per_page - 1) // per_page
        })

    @app.route('/api/players/<player_id>', methods=['GET'])
    def get_player(player_id):
        """Retrieve a single player with performance stats"""
        try:
            player = db.players.find_one({'_id': ObjectId(player_id)})
            if not player:
                return jsonify({'error': 'Player not found'}), 404
                
            # Convert ObjectId to string
            player['_id'] = str(player['_id'])
            
            # Get player statistics
            batting_stats = calculate_batting_stats(db, player_id)
            bowling_stats = calculate_bowling_stats(db, player_id)
            
            player['batting_stats'] = batting_stats
            player['bowling_stats'] = bowling_stats
            
            return jsonify(player)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    @app.route('/api/players/<player_id>/matches', methods=['GET'])
    def get_player_matches(player_id):
        """Get matches played by a specific player"""
        try:
            page = int(request.args.get('page', 1))
            per_page = int(request.args.get('per_page', 10))
            
            # Find matches where this player participated
            pipeline = [
                {'$match': {'players': {'$elemMatch': {'player_id': ObjectId(player_id)}}}},
                {'$skip': (page - 1) * per_page},
                {'$limit': per_page}
            ]
            
            matches = list(db.matches.aggregate(pipeline))
            
            # Count total matches for this player
            total_matches = db.matches.count_documents(
                {'players': {'$elemMatch': {'player_id': ObjectId(player_id)}}}
            )
            
            # Convert ObjectIds to strings
            for match in matches:
                match['_id'] = str(match['_id'])
                for player in match.get('players', []):
                    player['player_id'] = str(player['player_id'])
            
            return jsonify({
                'matches': matches,
                'total': total_matches,
                'page': page,
                'per_page': per_page,
                'pages': (total_matches + per_page - 1) // per_page
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500

def calculate_batting_stats(db, player_id):
    """Calculate batting statistics for a player"""
    # In a real system, this would query ball-by-ball data to calculate stats
    # For prototype, we'll return hardcoded stats
    
    # Sample pipeline that would be used in a real system:
    # pipeline = [
    #     {'$match': {'batsman_id': ObjectId(player_id)}},
    #     {'$group': {
    #         '_id': None,
    #         'runs': {'$sum': '$runs'},
    #         'balls_faced': {'$sum': 1},
    #         'fours': {'$sum': {'$cond': [{'$eq': ['$runs', 4]}, 1, 0]}},
    #         'sixes': {'$sum': {'$cond': [{'$eq': ['$runs', 6]}, 1, 0]}}
    #     }}
    # ]
    # stats = list(db.balls.aggregate(pipeline))
    
    # Placeholder data for prototype
    return {
        'matches': 45,
        'innings': 42,
        'runs': 1520,
        'highest_score': 87,
        'average': 38.0,
        'strike_rate': 142.5,
        'fifties': 12,
        'hundreds': 0,
        'fours': 156,
        'sixes': 48
    }

def calculate_bowling_stats(db, player_id):
    """Calculate bowling statistics for a player"""
    # Similar to batting stats, in a real system this would query ball-by-ball data
    
    # Placeholder data for prototype
    return {
        'matches': 45,
        'innings': 40,
        'overs': 138.4,
        'runs_conceded': 1102,
        'wickets': 52,
        'best_bowling': '4/23',
        'average': 21.19,
        'economy': 7.96,
        'strike_rate': 16.0,
        'four_wickets': 2,
        'five_wickets': 0
    }
