# WicketWise - Cricket Match Analytics & Player Performance System

WicketWise is a comprehensive cricket analytics platform that provides insights into match data, player performance, and team statistics.

## Project Overview

This project implements a data analytics system for cricket matches with the following components:

- **Data Storage**: MongoDB for storing match data, player statistics, and team information
- **Backend API**: Flask RESTful API for data retrieval and analysis
- **Frontend**: React-based dashboard for visualization

## Features

- Match analytics and statistics
- Player performance tracking
- Team performance analysis
- Performance predictions and insights
- Interactive data visualization

## Tech Stack

- **Backend**: Flask + RESTful API
- **Database**: MongoDB Atlas
- **Frontend**: React
- **Data Analysis**: Python (Pandas, NumPy)

## Project Structure

```
WicketWise/
├── backend/             # Flask API server
│   ├── api/             # API endpoints
│   │   ├── matches.py   # Match-related endpoints
│   │   ├── players.py   # Player-related endpoints
│   │   ├── teams.py     # Team-related endpoints
│   │   ├── analytics.py # Analytics endpoints
│   │   └── routes.py    # Route registration
│   └── app.py           # Flask application
├── frontend/            # React application
│   ├── public/          # Static files
│   └── src/             # React source code
│       ├── components/  # Reusable components
│       ├── pages/       # Page components
│       └── services/    # API services
└── data/                # Sample data and scripts
    └── generate_sample_data.py  # Script to populate database
```

## Setup Instructions

### Prerequisites

1. Python 3.8+ with pip
2. Node.js and npm
3. MongoDB Atlas account

### Backend Setup

1. Navigate to the project directory and set up a virtual environment:
   ```
   cd WicketWise
   python -m venv venv
   ```

2. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

3. Install Python dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Configure MongoDB:
   - Create a MongoDB Atlas cluster
   - Update the connection string in `.env` file in the backend directory

5. Generate sample data:
   ```
   python data/generate_sample_data.py
   ```

6. Start the Flask server:
   ```
   cd backend
   flask run
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the React development server:
   ```
   npm start
   ```

4. Open your browser and navigate to http://localhost:3000

## API Endpoints

### Matches

- `GET /api/matches` - List all matches with pagination
- `GET /api/matches/<match_id>` - Get details of a specific match

### Players

- `GET /api/players` - List all players with pagination
- `GET /api/players/<player_id>` - Get details of a specific player
- `GET /api/players/<player_id>/matches` - Get matches of a specific player

### Teams

- `GET /api/teams` - List all teams
- `GET /api/teams/<team_id>` - Get details of a specific team
- `GET /api/teams/<team_id>/matches` - Get matches of a specific team

### Analytics

- `GET /api/analytics/performance_trends/<player_id>` - Get performance trends for a player
- `GET /api/analytics/team_performance/<team_id>` - Get team performance analytics
- `POST /api/analytics/match_predictions` - Predict match outcome
- `GET /api/analytics/head_to_head` - Get head-to-head statistics

## Future Enhancements

- Real-time data updates during live matches
- Machine learning models for performance prediction
- Mobile application for on-the-go analytics
- Advanced visualizations and interactive reports
- Social features for sharing insights

## License

MIT License
