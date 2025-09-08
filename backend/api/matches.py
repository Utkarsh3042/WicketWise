from flask import Blueprint, request, jsonify
from bson import ObjectId
import pandas as pd
from .utils import serialize_doc

matches_bp = Blueprint('matches', __name__)

def register_match_routes(app, db):
    @app.route('/api/matches', methods=['GET'])
    def get_matches():
        """Retrieve all matches with pagination"""
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 10))
        
        # Apply filters if provided
        filters = {}
        if request.args.get('venue'):
            filters['venue'] = request.args.get('venue')
        if request.args.get('team'):
            filters['$or'] = [
                {'team1.name': request.args.get('team')},
                {'team2.name': request.args.get('team')}
            ]
            
        # Query with pagination
        matches = list(db.matches.find(filters)
                       .skip((page - 1) * per_page)
                       .limit(per_page))
        
        # Count total matches for pagination
        total_matches = db.matches.count_documents(filters)
        
        matches = serialize_doc(matches)
        
        return jsonify({
            'matches': matches,
            'total': total_matches,
            'page': page,
            'per_page': per_page,
            'pages': (total_matches + per_page - 1) // per_page
        })

    @app.route('/api/matches/<match_id>', methods=['GET'])
    def get_match(match_id):
        """Retrieve a single match with detailed ball-by-ball data"""
        try:
            match = db.matches.find_one({'_id': ObjectId(match_id)})
            if match:
                # Get ball-by-ball data for this match
                balls = list(db.balls.find({'match_id': ObjectId(match_id)}))
                
                match = serialize_doc(match)
                balls = serialize_doc(balls)
                
                match['balls'] = balls
                return jsonify(match)
            return jsonify({'error': 'Match not found'}), 404
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    @app.route('/api/matches/simulate', methods=['POST'])
    def simulate_match():
        """Simulate a new match with ball-by-ball data"""
        try:
            # This would be a more complex function in a real system
            # Here we'll create a simple match structure
            match_data = request.json
            
            # Basic validation
            if not match_data or 'team1' not in match_data or 'team2' not in match_data:
                return jsonify({'error': 'Invalid match data'}), 400
                
            # Insert match record
            match_id = db.matches.insert_one({
                'date': match_data.get('date', pd.Timestamp.now().strftime('%Y-%m-%d')),
                'venue': match_data.get('venue', 'Unknown Stadium'),
                'team1': match_data.get('team1'),
                'team2': match_data.get('team2'),
                'format': match_data.get('format', 'T20'),
                'result': match_data.get('result', 'Pending')
            }).inserted_id
            
            # Here you would add code to simulate the ball-by-ball data
            # For the prototype, we'll just return the match_id
            return jsonify({
                'message': 'Match simulated successfully',
                'match_id': str(match_id)
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    @matches_bp.route('/api/matches')
    def get_matches():
        # ...existing code to fetch matches...
        matches = list(db.matches.find().skip(skip).limit(per_page))
        matches = [serialize_doc(m) for m in matches]
        return jsonify({
            "matches": matches,
            "page": page,
            "per_page": per_page,
            "total": db.matches.count_documents({})
        })
