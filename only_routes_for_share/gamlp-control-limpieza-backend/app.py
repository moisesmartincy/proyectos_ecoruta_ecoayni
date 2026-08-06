import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from repository import GamlpRepository
from service import GamlpService

load_dotenv(Path(__file__).resolve().parent / '.env')

logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

app = Flask(__name__)

frontend_url = os.getenv('FRONTEND_URL', '*')
CORS(app, resources={r"/api/*": {"origins": frontend_url}})

repo = GamlpRepository()
service = GamlpService(repo)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy"})


@app.route('/api/rutas', methods=['GET'])
def get_rutas():
    try:
        return jsonify(service.get_all_routes())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
