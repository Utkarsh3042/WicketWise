import json
import random
import datetime
from pymongo import MongoClient
from bson import ObjectId
import pandas as pd
import numpy as np

def connect_to_mongodb():
    # Replace with your MongoDB Atlas connection string
    connection_string = "mongodb+srv://admin:utkarsh30402@cluster0.ppluwnp.mongodb.net/wicketwise?retryWrites=true&w=majority&appName=Cluster0"
    client = MongoClient(connection_string)
    return client.wicketwise

def generate_teams(db, num_teams=10):
    """Generate sample cricket teams"""
    teams = []
    team_names = [
        "Mumbai Indians", "Chennai Super Kings", "Royal Challengers Bangalore",
        "Kolkata Knight Riders", "Delhi Capitals", "Rajasthan Royals",
        "Sunrisers Hyderabad", "Punjab Kings", "Gujarat Titans", "Lucknow Super Giants"
    ]
    
    home_venues = [
        "Wankhede Stadium", "M.A. Chidambaram Stadium", "M. Chinnaswamy Stadium",
        "Eden Gardens", "Arun Jaitley Stadium", "Sawai Mansingh Stadium",
        "Rajiv Gandhi International Cricket Stadium", "Punjab Cricket Association Stadium",
        "Narendra Modi Stadium", "BRSABV Ekana Cricket Stadium"
    ]
    
    colors = [
        "Blue", "Yellow", "Red", "Purple", "Blue and Red", 
        "Pink and Blue", "Orange", "Red and White", "Blue and Orange", "Blue and Maroon"
    ]
    
    for i in range(min(num_teams, len(team_names))):
        team = {
            "_id": ObjectId(),
            "name": team_names[i],
            "short_name": "".join([name[0] for name in team_names[i].split()]),
            "home_venue": home_venues[i],
            "established": random.randint(2008, 2022),
            "primary_color": colors[i],
            "titles": random.randint(0, 5),
            "captain": None,  # Will be filled after player generation
            "coach": f"Coach {i+1}"
        }
        teams.append(team)
    
    if db is not None:
        db.teams.insert_many(teams)
        print(f"Inserted {len(teams)} teams into the database")
    
    return teams

def generate_players(db, teams, num_players_per_team=15):
    """Generate sample cricket players for each team"""
    roles = ["Batsman", "Bowler", "All-rounder", "Wicket-keeper"]
    batting_styles = ["Right-handed", "Left-handed"]
    bowling_styles = ["Right-arm fast", "Left-arm fast", "Right-arm medium", 
                      "Left-arm medium", "Right-arm off-spin", "Left-arm orthodox", 
                      "Right-arm leg-spin", "Left-arm unorthodox"]
    
    first_names = ["Virat", "Rohit", "MS", "Jasprit", "Ravindra", "Hardik", 
                  "KL", "Shikhar", "Rishabh", "Yuzvendra", "Bhuvneshwar", 
                  "Suresh", "Shreyas", "Sanju", "Ishan", "Rahul"]
    
    last_names = ["Kohli", "Sharma", "Dhoni", "Bumrah", "Jadeja", "Pandya", 
                 "Rahul", "Dhawan", "Pant", "Chahal", "Kumar", 
                 "Raina", "Iyer", "Samson", "Kishan", "Chahar"]
    
    all_players = []
    
    for team in teams:
        for _ in range(num_players_per_team):
            role = random.choice(roles)
            
            player = {
                "_id": ObjectId(),
                "name": f"{random.choice(first_names)} {random.choice(last_names)}",
                "team_id": team["_id"],
                "role": role,
                "batting_style": random.choice(batting_styles),
                "bowling_style": random.choice(bowling_styles) if role != "Wicket-keeper" else None,
                "date_of_birth": datetime.datetime(
                    random.randint(1985, 2002),
                    random.randint(1, 12),
                    random.randint(1, 28)
                ).strftime("%Y-%m-%d"),
                "nationality": "Indian",  # Simplified for demo
                "matches_played": random.randint(10, 200),
                "debut_year": random.randint(2008, 2023)
            }
            all_players.append(player)
        
        # Select random player as captain
        captain = random.choice([p for p in all_players if p["team_id"] == team["_id"]])
        team["captain"] = captain["_id"]
    
    if db is not None:
        db.players.insert_many(all_players)
        # Update teams with captains
        for team in teams:
            db.teams.update_one(
                {"_id": team["_id"]},
                {"$set": {"captain": team["captain"]}}
            )
        print(f"Inserted {len(all_players)} players into the database")
        print("Updated teams with captain information")
    
    return all_players

def generate_matches(db, teams, num_matches=30):
    """Generate sample cricket matches with ball-by-ball data"""
    venues = [
        "Wankhede Stadium", "M.A. Chidambaram Stadium", "M. Chinnaswamy Stadium",
        "Eden Gardens", "Arun Jaitley Stadium", "Sawai Mansingh Stadium",
        "Rajiv Gandhi International Cricket Stadium", "Punjab Cricket Association Stadium",
        "Narendra Modi Stadium", "BRSABV Ekana Cricket Stadium"
    ]
    
    match_formats = ["T20", "ODI", "Test"]
    
    matches = []
    
    # Start date for matches (go back a few months)
    start_date = datetime.datetime.now() - datetime.timedelta(days=120)
    
    for i in range(num_matches):
        # Select two random teams
        match_teams = random.sample(teams, 2)
        team1 = match_teams[0]
        team2 = match_teams[1]
        
        # Set match date (more recent matches are more likely)
        days_ago = int(np.random.exponential(30))
        match_date = (start_date + datetime.timedelta(days=i*3 - days_ago)).strftime("%Y-%m-%d")
        
        # Determine format (more T20s than others)
        weights = [0.7, 0.25, 0.05]  # T20, ODI, Test
        match_format = random.choices(match_formats, weights=weights)[0]
        
        # Determine venue
        venue = random.choice(venues)
        
        # Create match object
        match = {
            "_id": ObjectId(),
            "date": match_date,
            "venue": venue,
            "format": match_format,
            "team1": {
                "team_id": team1["_id"],
                "name": team1["name"]
            },
            "team2": {
                "team_id": team2["_id"],
                "name": team2["name"]
            },
            "toss": {
                "winner": random.choice([team1["name"], team2["name"]]),
                "decision": random.choice(["bat", "bowl"])
            }
        }
        
        # Determine winner
        winner = random.choice([team1, team2, None])
        if winner:
            margin_type = random.choice(["runs", "wickets"])
            margin_value = random.randint(1, 100) if margin_type == "runs" else random.randint(1, 10)
            
            match["result"] = {
                "winner": winner["name"],
                "margin": f"{margin_value} {margin_type}",
                "status": "completed"
            }
        else:
            # Draw, abandoned, etc.
            match["result"] = {
                "winner": None,
                "status": random.choice(["draw", "abandoned", "no result"])
            }
        
        matches.append(match)
    
    if db is not None:
        db.matches.insert_many(matches)
        print(f"Inserted {len(matches)} matches into the database")
    
    return matches

def generate_ball_by_ball_data(db, matches, players, num_balls_per_match=120):
    """Generate sample ball-by-ball data for each match"""
    all_balls = []
    
    for match in matches:
        # Get players from both teams
        team1_id = match["team1"]["team_id"]
        team2_id = match["team2"]["team_id"]
        
        team1_players = [p for p in players if p["team_id"] == team1_id]
        team2_players = [p for p in players if p["team_id"] == team2_id]
        
        # First innings - team1 batting, team2 bowling
        batting_team = team1_players
        bowling_team = team2_players
        
        # Current batsmen and bowler
        batsmen = random.sample([p for p in batting_team if p["role"] in ["Batsman", "All-rounder", "Wicket-keeper"]], 2)
        bowler = random.choice([p for p in bowling_team if p["role"] in ["Bowler", "All-rounder"]])
        
        # Generate balls for first innings
        current_over = 0
        balls_in_over = 0
        total_runs = 0
        wickets = 0
        
        for i in range(num_balls_per_match // 2):
            # Switch bowler at end of over
            if balls_in_over == 6:
                current_over += 1
                balls_in_over = 0
                bowler = random.choice([p for p in bowling_team if p["role"] in ["Bowler", "All-rounder"] and p["_id"] != bowler["_id"]])
            
            # Determine ball outcome
            outcomes = ["dot", "1 run", "2 runs", "3 runs", "4 runs", "6 runs", "wicket", "wide", "no ball"]
            weights = [0.4, 0.25, 0.1, 0.02, 0.1, 0.05, 0.05, 0.02, 0.01]
            outcome = random.choices(outcomes, weights=weights)[0]
            
            # Create ball object
            ball = {
                "_id": ObjectId(),
                "match_id": match["_id"],
                "innings": 1,
                "over": current_over,
                "ball": balls_in_over + 1,
                "batsman_id": batsmen[0]["_id"],
                "bowler_id": bowler["_id"],
                "non_striker_id": batsmen[1]["_id"],
                "outcome": outcome
            }
            
            # Add runs and update stats based on outcome
            if "run" in outcome:
                runs = int(outcome.split()[0])
                ball["runs"] = runs
                total_runs += runs
                
                # Swap batsmen if odd number of runs
                if runs % 2 == 1:
                    batsmen = [batsmen[1], batsmen[0]]
                
            elif outcome == "wicket":
                ball["runs"] = 0
                ball["wicket_type"] = random.choice([
                    "bowled", "caught", "lbw", "stumped", 
                    "run out", "caught and bowled"
                ])
                ball["player_out_id"] = batsmen[0]["_id"]
                wickets += 1
                
                # Replace batsman if out (unless all out)
                if wickets < 10:
                    remaining_batsmen = [p for p in batting_team 
                                         if p["role"] in ["Batsman", "All-rounder", "Wicket-keeper"]
                                         and p["_id"] not in [b["_id"] for b in batsmen]]
                    if remaining_batsmen:
                        batsmen[0] = random.choice(remaining_batsmen)
                
            elif outcome == "wide" or outcome == "no ball":
                ball["runs"] = 1  # Extra
                ball["extras"] = True
                ball["extras_type"] = outcome
                total_runs += 1
                # No increment to balls_in_over for wides/no balls
                all_balls.append(ball)
                continue
            
            all_balls.append(ball)
            balls_in_over += 1
            
            # End innings if all out or overs complete
            if wickets >= 10 or (current_over >= 20 and balls_in_over >= 6):
                break
        
        # Second innings - team2 batting, team1 bowling
        batting_team = team2_players
        bowling_team = team1_players
        
        # Reset for second innings
        batsmen = random.sample([p for p in batting_team if p["role"] in ["Batsman", "All-rounder", "Wicket-keeper"]], 2)
        bowler = random.choice([p for p in bowling_team if p["role"] in ["Bowler", "All-rounder"]])
        current_over = 0
        balls_in_over = 0
        innings_2_runs = 0
        wickets = 0
        
        target = total_runs + 1
        
        for i in range(num_balls_per_match // 2):
            # Switch bowler at end of over
            if balls_in_over == 6:
                current_over += 1
                balls_in_over = 0
                bowler = random.choice([p for p in bowling_team if p["role"] in ["Bowler", "All-rounder"] and p["_id"] != bowler["_id"]])
            
            # Determine ball outcome
            outcomes = ["dot", "1 run", "2 runs", "3 runs", "4 runs", "6 runs", "wicket", "wide", "no ball"]
            weights = [0.4, 0.25, 0.1, 0.02, 0.1, 0.05, 0.05, 0.02, 0.01]
            outcome = random.choices(outcomes, weights=weights)[0]
            
            # Create ball object
            ball = {
                "_id": ObjectId(),
                "match_id": match["_id"],
                "innings": 2,
                "over": current_over,
                "ball": balls_in_over + 1,
                "batsman_id": batsmen[0]["_id"],
                "bowler_id": bowler["_id"],
                "non_striker_id": batsmen[1]["_id"],
                "outcome": outcome,
                "target": target
            }
            
            # Add runs and update stats based on outcome
            if "run" in outcome:
                runs = int(outcome.split()[0])
                ball["runs"] = runs
                innings_2_runs += runs
                
                # Swap batsmen if odd number of runs
                if runs % 2 == 1:
                    batsmen = [batsmen[1], batsmen[0]]
                
            elif outcome == "wicket":
                ball["runs"] = 0
                ball["wicket_type"] = random.choice([
                    "bowled", "caught", "lbw", "stumped", 
                    "run out", "caught and bowled"
                ])
                ball["player_out_id"] = batsmen[0]["_id"]
                wickets += 1
                
                # Replace batsman if out (unless all out)
                if wickets < 10:
                    remaining_batsmen = [p for p in batting_team 
                                         if p["role"] in ["Batsman", "All-rounder", "Wicket-keeper"]
                                         and p["_id"] not in [b["_id"] for b in batsmen]]
                    if remaining_batsmen:
                        batsmen[0] = random.choice(remaining_batsmen)
                
            elif outcome == "wide" or outcome == "no ball":
                ball["runs"] = 1  # Extra
                ball["extras"] = True
                ball["extras_type"] = outcome
                innings_2_runs += 1
                # No increment to balls_in_over for wides/no balls
                all_balls.append(ball)
                continue
            
            all_balls.append(ball)
            balls_in_over += 1
            
            # End innings if target reached, all out, or overs complete
            if innings_2_runs >= target or wickets >= 10 or (current_over >= 20 and balls_in_over >= 6):
                break
    
    if db is not None:
        db.balls.insert_many(all_balls)
        print(f"Inserted {len(all_balls)} ball-by-ball records into the database")
    
    return all_balls

def main():
    print("Connecting to MongoDB...")
    db = connect_to_mongodb()
    
    print("Generating sample cricket data...")
    
    # Generate teams
    teams = generate_teams(db)
    
    # Generate players
    players = generate_players(db, teams)
    
    # Generate matches
    matches = generate_matches(db, teams)
    
    # Generate ball-by-ball data
    balls = generate_ball_by_ball_data(db, matches, players)
    
    print("Sample data generation complete!")

if __name__ == "__main__":
    main()
