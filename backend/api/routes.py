from .matches import register_match_routes
from .players import register_player_routes
from .teams import register_team_routes
from .analytics import register_analytics_routes

def register_routes(app, db):
    """Register all API routes for the application"""
    register_match_routes(app, db)
    register_player_routes(app, db)
    register_team_routes(app, db)
    register_analytics_routes(app, db)
