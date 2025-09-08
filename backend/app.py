import os
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from api.routes import register_routes

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB connection
def get_mongo_client():
    mongo_uri = os.getenv("MONGO_URI", "mongodb+srv://username:password@cluster.mongodb.net/wicketwise?retryWrites=true&w=majority")
    return MongoClient(mongo_uri)

# Initialize MongoDB client
mongo_client = get_mongo_client()
db = mongo_client.get_database('wicketwise')

# Register routes
register_routes(app, db)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "database_connected": mongo_client is not None
    })

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)
