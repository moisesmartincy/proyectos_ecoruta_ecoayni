from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import json
import os
from functools import wraps
import jwt
from typing import List, Dict, Any
import pyodbc
from typing import List, Dict, Any

CONN_STRING = (
    "Driver={SQL Server};"
    "Server=ecorutaserv.database.windows.net,1433;"
    "Database=BD_ecoruta;"
    "Uid=ecoruta;"
    "Pwd=ruta123eco.;"
    "Encrypt=yes;"
    "TrustServerCertificate=no;"
)

def get_db_connection():
    return pyodbc.connect(CONN_STRING)

def fetch_rutas() -> List[Dict[str, Any]]:
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id_ruta, nombre, descripcion, origen_lat, origen_lng, 
                   destino_lat, destino_lng, puntos_intermedios, dias_semana,
                   hora_inicio, hora_fin, estado_ruta, num_contenedores, distancia_km
            FROM RutaRecoleccion
        """)
        columnas = [col[0] for col in cursor.description]
        filas = cursor.fetchall()
        conn.close()
        
        rutas = []
        for fila in filas:
            ruta_dict = dict(zip(columnas, fila))
            rutas.append(ruta_dict)
        return rutas
    except Exception as e:
        print(f"Error fetching rutas: {e}")
        return []

def fetch_reportes() -> List[Dict[str, Any]]:
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, ciudadano_id, tipo, ubicacion, descripcion, 
                   estado, foto, fecha, ecocreditos
            FROM Reportes
        """)
        columnas = [col[0] for col in cursor.description]
        filas = cursor.fetchall()
        conn.close()
        
        reportes = []
        for fila in filas:
            reporte_dict = dict(zip(columnas, fila))
            reportes.append(reporte_dict)
        return reportes
    except Exception as e:
        print(f"Error fetching reportes: {e}")
        return []

app = Flask(__name__)
CORS(app)

# Config
app.config['SECRET_KEY'] = 'ecocreditos-lp-2024'
UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Tipos
class Ruta:
    def __init__(self, id_ruta: int, nombre: str, origen_lat: float, origen_lng: float,
                 destino_lat: float, destino_lng: float, estado_ruta: str = 'activa'):
        self.id_ruta = id_ruta
        self.nombre = nombre
        self.descripcion = None
        self.origen_lat = origen_lat
        self.origen_lng = origen_lng
        self.destino_lat = destino_lat
        self.destino_lng = destino_lng
        self.puntos_intermedios = None
        self.dias_semana = None
        self.hora_inicio = None
        self.hora_fin = None
        self.estado_ruta = estado_ruta
        self.num_contenedores = 0
        self.distancia_km = 0.0
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            'id_ruta': self.id_ruta,
            'nombre': self.nombre,
            'descripcion': self.descripcion,
            'origen_lat': self.origen_lat,
            'origen_lng': self.origen_lng,
            'destino_lat': self.destino_lat,
            'destino_lng': self.destino_lng,
            'puntos_intermedios': self.puntos_intermedios,
            'dias_semana': self.dias_semana,
            'hora_inicio': self.hora_inicio,
            'hora_fin': self.hora_fin,
            'estado_ruta': self.estado_ruta,
            'num_contenedores': self.num_contenedores,
            'distancia_km': self.distancia_km
        }

# BD simulada
database = {
    'reportes': [],
    'usuarios': {},
    'ecocreditos': {},
    'aliados': [],
    'canjes': [],
    'rutas': []
}

# Datos de prueba para rutas
def init_rutas():
    rutas_data = [
        {'id': 1, 'nombre': 'Ruta Centro', 'lat_o': -16.50, 'lng_o': -68.117, 
         'lat_d': -16.51, 'lng_d': -68.12, 'horario': ('06:00:00', '14:00:00'), 
         'dias': 'Lun,Mar,Mie,Jue,Vie', 'contenedores': 45, 'distancia': 12.5, 'estado': 'activa'},
        {'id': 2, 'nombre': 'Ruta Sud', 'lat_o': -16.55, 'lng_o': -68.13, 
         'lat_d': -16.58, 'lng_d': -68.14, 'horario': ('07:00:00', '15:00:00'), 
         'dias': 'Lun,Mar,Mie,Jue,Vie', 'contenedores': 38, 'distancia': 18.3, 'estado': 'activa'},
        {'id': 3, 'nombre': 'Ruta Norte', 'lat_o': -16.45, 'lng_o': -68.10, 
         'lat_d': -16.42, 'lng_d': -68.11, 'horario': ('06:30:00', '14:30:00'), 
         'dias': 'Mar,Jue,Sab', 'contenedores': 32, 'distancia': 15.8, 'estado': 'inactiva'},
    ]
    
    for r in rutas_data:
        ruta = Ruta(r['id'], r['nombre'], r['lat_o'], r['lng_o'], r['lat_d'], r['lng_d'], r['estado'])
        ruta.descripcion = f"Ruta de recolección en zona {r['nombre']}"
        ruta.hora_inicio = r['horario'][0]
        ruta.hora_fin = r['horario'][1]
        ruta.dias_semana = r['dias']
        ruta.num_contenedores = r['contenedores']
        ruta.distancia_km = r['distancia']
        database['rutas'].append(ruta)

init_rutas()

# Middleware
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').split(' ')[-1] if request.headers.get('Authorization') else None
        if not token:
            return {'error': 'Token requerido'}, 401
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            request.usuario_id = data['usuario_id']
            request.rol = data['rol']
        except:
            return {'error': 'Token inválido'}, 401
        return f(*args, **kwargs)
    return decorated

# ====== AUTH ======
@app.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    usuario_id = data.get('usuario_id')
    rol = data.get('rol', 'ciudadano')  # ciudadano, gamlp, lapazlimpia
    
    if usuario_id not in database['usuarios']:
        database['usuarios'][usuario_id] = {'rol': rol, 'creado': datetime.now().isoformat()}
        database['ecocreditos'][usuario_id] = 0
    
    token = jwt.encode({
        'usuario_id': usuario_id,
        'rol': rol,
        'exp': datetime.utcnow() + timedelta(days=30)
    }, app.config['SECRET_KEY'], algorithm='HS256')
    
    return {'token': token, 'usuario_id': usuario_id, 'rol': rol}

# ====== CIUDADANO ======
@app.route('/ciudadano/reportar', methods=['POST'])
@token_required
def crear_reporte():
    if request.usuario_id not in database['usuarios'] or database['usuarios'][request.usuario_id]['rol'] != 'ciudadano':
        if 'archivo' in request.files:
            archivo = request.files['archivo']
            archivo.save(os.path.join(UPLOAD_FOLDER, archivo.filename))
    
    reporte = {
        'id': len(database['reportes']) + 1,
        'ciudadano_id': request.usuario_id,
        'tipo': request.form.get('tipo'),
        'ubicacion': json.loads(request.form.get('ubicacion', '{}')),
        'descripcion': request.form.get('descripcion', ''),
        'estado': 'Reportado',
        'foto': request.files.get('foto').filename if 'foto' in request.files else None,
        'fecha': datetime.now().isoformat(),
        'ecocreditos': 0
    }
    database['reportes'].append(reporte)
    return reporte, 201

@app.route('/ciudadano/reportes', methods=['GET'])
@token_required
def mis_reportes():
    reportes = [r for r in database['reportes'] if r['ciudadano_id'] == request.usuario_id]
    return {'reportes': reportes}

@app.route('/ciudadano/ecocreditos', methods=['GET'])
@token_required
def saldo_ecocreditos():
    saldo = database['ecocreditos'].get(request.usuario_id, 0)
    return {'saldo': saldo, 'usuario_id': request.usuario_id}

@app.route('/ciudadano/puntos-cercanos', methods=['GET'])
@token_required
def puntos_cercanos():
    lat = float(request.args.get('lat', 0))
    lng = float(request.args.get('lng', 0))
    radio = float(request.args.get('radio', 1))
    
    cercanos = [r for r in database['reportes'] 
                if abs(r['ubicacion'].get('lat', 0) - lat) < radio and 
                   abs(r['ubicacion'].get('lng', 0) - lng) < radio]
    return {'puntos': cercanos}

@app.route('/ciudadano/aliados', methods=['GET'])
@token_required
def consultar_aliados():
    return {'aliados': database['aliados']}

@app.route('/ciudadano/canjes', methods=['POST'])
@token_required
def canjear_ecocreditos():
    data = request.json
    aliado_id = data.get('aliado_id')
    costo = data.get('costo')
    
    saldo = database['ecocreditos'].get(request.usuario_id, 0)
    if saldo < costo:
        return {'error': 'Saldo insuficiente'}, 400
    
    canje = {
        'id': len(database['canjes']) + 1,
        'ciudadano_id': request.usuario_id,
        'aliado_id': aliado_id,
        'costo': costo,
        'codigo': f'CANJE-{len(database["canjes"]) + 1}',
        'estado': 'Pendiente',
        'fecha': datetime.now().isoformat()
    }
    database['canjes'].append(canje)
    database['ecocreditos'][request.usuario_id] -= costo
    
    return canje, 201

# ====== GAMLP ======
@app.route('/gamlp/dashboard', methods=['GET'])
@token_required
def dashboard_gamlp():
    total_reportes = len(database['reportes'])
    estados = {}
    for r in database['reportes']:
        estado = r['estado']
        estados[estado] = estados.get(estado, 0) + 1
    
    indicadores = {
        'total_reportes': total_reportes,
        'por_estado': estados,
        'tiempo_promedio_atencion': '2.5 días',
        'participacion_ciudadana': len(set(r['ciudadano_id'] for r in database['reportes']))
    }
    
    return {'indicadores': indicadores, 'reportes': database['reportes']}

@app.route('/gamlp/reportes', methods=['GET'])
@token_required
def listar_reportes_gamlp():
    filtro_estado = request.args.get('estado')
    reportes = database['reportes']
    if filtro_estado:
        reportes = [r for r in reportes if r['estado'] == filtro_estado]
    return {'reportes': reportes}

@app.route('/gamlp/priorizar/<int:reporte_id>', methods=['PUT'])
@token_required
def priorizar_reporte(reporte_id):
    for r in database['reportes']:
        if r['id'] == reporte_id:
            r['estado'] = 'Priorizado'
            return r
    return {'error': 'Reporte no encontrado'}, 404

@app.route('/gamlp/zonas-criticas', methods=['GET'])
@token_required
def zonas_criticas():
    concentracion = {}
    for r in database['reportes']:
        zona = f"{r['ubicacion'].get('lat', 0):.1f},{r['ubicacion'].get('lng', 0):.1f}"
        concentracion[zona] = concentracion.get(zona, 0) + 1
    
    zonas_ordenadas = sorted(concentracion.items(), key=lambda x: x[1], reverse=True)[:5]
    return {'zonas_criticas': zonas_ordenadas}

# ====== LA PAZ LIMPIA ======
@app.route('/lapazlimpia/incidencias', methods=['GET'])
@token_required
def incidencias_lapazlimpia():
    reportes = fetch_reportes()
    priorizados = [r for r in reportes if r.get('estado') in ['Priorizado', 'En revisión']]
    return {'incidencias': priorizados}

@app.route('/lapazlimpia/actualizar/<int:reporte_id>', methods=['PUT'])
@token_required
def actualizar_incidencia(reporte_id):
    data = request.json
    nuevo_estado = data.get('estado')
    
    for r in database['reportes']:
        if r['id'] == reporte_id:
            r['estado'] = nuevo_estado
            if nuevo_estado == 'Atendido':
                ciudadano = r['ciudadano_id']
                database['ecocreditos'][ciudadano] = database['ecocreditos'].get(ciudadano, 0) + 10
                r['ecocreditos'] = 10
            return r
    return {'error': 'Reporte no encontrado'}, 404

@app.route('/lapazlimpia/registrar-atencion', methods=['POST'])
@token_required
def registrar_atencion():
    data = request.json
    atencion = {
        'id': len(database['reportes']),
        'fecha': datetime.now().isoformat(),
        'equipo': request.usuario_id,
        'reporte_id': data.get('reporte_id'),
        'observaciones': data.get('observaciones', '')
    }
    return atencion, 201

# ====== ALIADOS ======
@app.route('/aliados/listar', methods=['GET'])
@token_required
def listar_aliados():
    aliados_muestra = [
        {'id': 1, 'nombre': 'Café La Paz', 'tipo': 'Comercio', 'beneficios': [{'nombre': 'Bebida gratis', 'costo': 50}]},
        {'id': 2, 'nombre': 'GreenCycle', 'tipo': 'Reciclador', 'beneficios': []},
        {'id': 3, 'nombre': 'Eco Movement', 'tipo': 'ONG', 'beneficios': []}
    ]
    return {'aliados': aliados_muestra}

# ====== RUTAS ======
@app.route('/api/rutas', methods=['GET'])
def get_rutas():
    estado = request.args.get('estado', 'todas')
    rutas = fetch_rutas()
    
    if estado != 'todas':
        rutas = [r for r in rutas if r.get('estado_ruta') == estado]
    
    return jsonify({'rutas': rutas}), 200


@app.route('/health', methods=['GET'])
def health():
    return {'status': 'OK', 'timestamp': datetime.now().isoformat()}

if __name__ == '__main__':
    app.run(debug=True, port=5000)
