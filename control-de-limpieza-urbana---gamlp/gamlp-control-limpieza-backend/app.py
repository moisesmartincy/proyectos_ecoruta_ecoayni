import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from repository import GamlpRepository
from service import GamlpService

# Load .env from current directory (backend-repo/)
load_dotenv(Path(__file__).resolve().parent / '.env')

logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

app = Flask(__name__)

# CORS: Accept frontend domain from env or allow all in development
frontend_url = os.getenv('FRONTEND_URL', '*')
CORS(app, resources={r"/api/*": {"origins": frontend_url}})

logging.getLogger('flask.app').setLevel(logging.INFO)

repo = GamlpRepository()
service = GamlpService(repo)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "service": "Flask GAMLP Residuos Backend",
        "database": "Azure SQL Server"
    })


@app.route('/api/reportes', methods=['GET'])
def get_reportes():
    try:
        return jsonify(service.get_all_reports())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/contenedores', methods=['GET'])
def get_contenedores():
    try:
        return jsonify(service.get_all_containers())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/vehiculos', methods=['GET'])
def get_vehiculos():
    try:
        return jsonify(service.get_all_vehicles())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/puntos_prioritarios', methods=['GET'])
def get_puntos_prioritarios():
    try:
        return jsonify(service.get_all_priority_points())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/analitica', methods=['GET'])
def get_analitica():
    try:
        return jsonify(service.calculate_analytics())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
