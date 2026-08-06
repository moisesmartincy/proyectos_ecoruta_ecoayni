"""
EcoCréditos LP - Backend Unificado
===================================
Combina los 3 sub-proyectos:
  1. Ciudadano      → EcoCréditos, reportes, contenedores, tienda
  2. GAMLP          → Dashboard admin, zonas críticas, priorización
  3. La Paz Limpia  → Módulo operativo, incidencias, atención
  4. Rutas          → Mapa de rutas de recolección (Azure SQL)

Puerto: 5000
"""

import os
import uuid
import json
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

load_dotenv(Path(__file__).resolve().parent / '.env')

import db  # módulo de conexión Azure SQL (con fallback a datos mock)

app = Flask(__name__)

frontend_url = os.getenv('FRONTEND_URL', '*')
CORS(app, resources={r"/*": {"origins": "*"}})

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# =============================================================================
# DATOS EN MEMORIA (para incidencias del GAMLP / LaPaz Limpia - demo hackathon)
# =============================================================================

incidencias = [
    {
        'id': 1,
        'titulo': 'Basura acumulada en Zona Central',
        'tipo': 'residuos',
        'estado': 'Reportado',
        'lat': -16.4897,
        'lng': -68.1193,
        'direccion': 'Calle Mercado esq. Camacho',
        'fecha': '2024-07-20',
        'foto': None,
        'prioridad': 'alta',
        'asignado_a': None,
        'descripcion': 'Basura sin recolectar por mas de 3 dias',
        'macrodistrito': 'Centro'
    },
    {
        'id': 2,
        'titulo': 'Punto critico de contaminacion',
        'tipo': 'contaminacion',
        'estado': 'En revision',
        'lat': -16.4950,
        'lng': -68.1350,
        'direccion': 'Rio Choqueyapu',
        'fecha': '2024-07-19',
        'foto': None,
        'prioridad': 'alta',
        'asignado_a': 'Jose Garcia',
        'descripcion': 'Vertido de residuos liquidos al rio',
        'macrodistrito': 'Cotahuma'
    },
    {
        'id': 3,
        'titulo': 'Via bloqueada por escombros',
        'tipo': 'escombros',
        'estado': 'Atendido',
        'lat': -16.4750,
        'lng': -68.1100,
        'direccion': 'Avenida Arce',
        'fecha': '2024-07-18',
        'foto': None,
        'prioridad': 'media',
        'asignado_a': 'Maria Lopez',
        'descripcion': 'Escombros de construccion bloqueando la via',
        'macrodistrito': 'San Antonio'
    },
    {
        'id': 4,
        'titulo': 'Contenedor lleno en Miraflores',
        'tipo': 'residuos',
        'estado': 'Priorizado',
        'lat': -16.5020,
        'lng': -68.1050,
        'direccion': 'Av. Bush, Miraflores',
        'fecha': '2024-07-21',
        'foto': None,
        'prioridad': 'alta',
        'asignado_a': None,
        'descripcion': 'Contenedor sin vaciarse desde hace 2 dias',
        'macrodistrito': 'Periferica'
    },
]

# Datos mock de contenedores y rutas (cuando Azure SQL no está disponible)
MOCK_CONTENEDORES = [
    {'id_contenedor': 1, 'codigo_qr': 'CB-001', 'ubicacion_lat': -16.4897, 'ubicacion_lng': -68.1193, 'capacidad': '240L', 'estado': 'Activo', 'id_macrodistrito': 1},
    {'id_contenedor': 2, 'codigo_qr': 'CB-002', 'ubicacion_lat': -16.4950, 'ubicacion_lng': -68.1350, 'capacidad': '240L', 'estado': 'Lleno', 'id_macrodistrito': 2},
    {'id_contenedor': 3, 'codigo_qr': 'CB-003', 'ubicacion_lat': -16.4750, 'ubicacion_lng': -68.1100, 'capacidad': '360L', 'estado': 'Medio', 'id_macrodistrito': 3},
    {'id_contenedor': 4, 'codigo_qr': 'CB-004', 'ubicacion_lat': -16.5020, 'ubicacion_lng': -68.1050, 'capacidad': '240L', 'estado': 'Activo', 'id_macrodistrito': 4},
]

MOCK_RUTAS = [
    {
        'id_ruta': 1,
        'nombre': 'Centro Historico',
        'descripcion': 'Ruta de recoleccion del centro de La Paz',
        'origen_lat': -16.4952,
        'origen_lng': -68.1351,
        'destino_lat': -16.5001,
        'destino_lng': -68.1275,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.134,-16.496],[-68.132,-16.498]]}',
        'dias_semana': 'Lun,Mar,Mie,Jue,Vie',
        'hora_inicio': '06:00:00',
        'hora_fin': '14:00:00',
        'estado_ruta': 'activa',
        'num_contenedores': 5,
        'distancia_km': 1.23
    },
    {
        'id_ruta': 2,
        'nombre': 'Miraflores',
        'descripcion': 'Ruta de recoleccion zona Miraflores',
        'origen_lat': -16.5020,
        'origen_lng': -68.1050,
        'destino_lat': -16.5100,
        'destino_lng': -68.0980,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.103,-16.504],[-68.101,-16.507]]}',
        'dias_semana': 'Lun,Mie,Vie',
        'hora_inicio': '07:00:00',
        'hora_fin': '15:00:00',
        'estado_ruta': 'activa',
        'num_contenedores': 3,
        'distancia_km': 0.98
    },
    {
        'id_ruta': 3,
        'nombre': 'Sopocachi',
        'descripcion': 'Ruta de recoleccion zona Sopocachi',
        'origen_lat': -16.5100,
        'origen_lng': -68.1200,
        'destino_lat': -16.5200,
        'destino_lng': -68.1150,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.119,-16.513],[-68.117,-16.516]]}',
        'dias_semana': 'Mar,Jue,Sab',
        'hora_inicio': '06:30:00',
        'hora_fin': '13:00:00',
        'estado_ruta': 'activa',
        'num_contenedores': 4,
        'distancia_km': 1.45
    },
]

MOCK_PUNTOS_RECICLAJE = [
    {'id_punto': 1, 'nombre': 'EcoPoint Centro', 'direccion': 'Plaza Murillo 123', 'latitud': -16.4975, 'longitud': -68.1335, 'horario_atencion': '08:00-18:00', 'telefono': '72345678', 'tipo_punto': 'reciclaje', 'estado': 'activo'},
    {'id_punto': 2, 'nombre': 'EcoPoint Miraflores', 'direccion': 'Av. Bush 456', 'latitud': -16.5010, 'longitud': -68.1070, 'horario_atencion': '09:00-17:00', 'telefono': '72345679', 'tipo_punto': 'reciclaje', 'estado': 'activo'},
]

MOCK_TIPOS_PROBLEMA = [
    {'id_tipo_problema': 1, 'nombre': 'Contenedor Lleno', 'descripcion': 'El contenedor esta lleno'},
    {'id_tipo_problema': 2, 'nombre': 'Basura Acumulada', 'descripcion': 'Acumulacion de basura en via publica'},
    {'id_tipo_problema': 3, 'nombre': 'Contenedor Danado', 'descripcion': 'El contenedor esta danado'},
    {'id_tipo_problema': 4, 'nombre': 'Escombros', 'descripcion': 'Escombros en via publica'},
    {'id_tipo_problema': 5, 'nombre': 'Liquidos Peligrosos', 'descripcion': 'Vertido de liquidos peligrosos'},
]

# Estado en memoria para demo ciudadano
ciudadano_data = {
    'usuario': {'id_usuario': 1, 'nombre_completo': 'Juan Perez', 'correo': 'juan@lapaz.bo', 'celular': '70000001', 'rol': 'ciudadano'},
    'balance': 150,
    'movimientos': [
        {'id_movimiento': 1, 'tipo': 'ingreso', 'concepto': 'reporte_valido', 'monto': 50, 'fecha_hora': '2024-07-19T10:00:00', 'descripcion': 'Reporto estado Lleno del contenedor CB-001'},
        {'id_movimiento': 2, 'tipo': 'ingreso', 'concepto': 'entrega_residuos', 'monto': 100, 'fecha_hora': '2024-07-18T09:00:00', 'descripcion': 'Entrega de 1.0 kg de Botellas PET en EcoPoint Centro'},
    ],
    'canjes': []
}

MOCK_ITEMS_CANJE = [
    {'id_item': 1, 'id_categoria': 1, 'nombre': 'Bono de transporte', 'descripcion': 'Bono Bs. 10 para transporte publico', 'costo_creditos': 100, 'stock': 50, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Transporte'},
    {'id_item': 2, 'id_categoria': 2, 'nombre': 'Descuento en mercado', 'descripcion': '10% descuento en mercado municipal', 'costo_creditos': 200, 'stock': 30, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Alimentacion'},
    {'id_item': 3, 'id_categoria': 3, 'nombre': 'Arbol nativo', 'descripcion': 'Un arbol nativo de Bolivia para plantar', 'costo_creditos': 300, 'stock': 20, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Medioambiente'},
]

# =============================================================================
# HELPERS
# =============================================================================

def get_user_balance():
    total = 0
    for m in ciudadano_data['movimientos']:
        if m['tipo'] == 'ingreso':
            total += m['monto']
        else:
            total -= m['monto']
    return total


# =============================================================================
# HEALTH CHECK
# =============================================================================

@app.route('/api/health', methods=['GET'])
@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'db_connected': db.is_db_available()})


# =============================================================================
# AUTH - Login simple (sin contraseña real, para demo)
# =============================================================================

@app.route('/auth/login', methods=['POST'])
def auth_login():
    """Login simple por rol para el hackathon."""
    data = request.json or {}
    usuario_id = data.get('usuario_id') or f"user_{uuid.uuid4().hex[:8]}"
    rol = data.get('rol', 'ciudadano')

    if rol not in ['ciudadano', 'gamlp', 'lapazlimpia']:
        return jsonify({'error': 'Rol no valido'}), 400

    # Token ficticio (suficiente para la demo)
    token = f"token_{rol}_{usuario_id}_{uuid.uuid4().hex[:12]}"

    return jsonify({
        'token': token,
        'usuario_id': usuario_id,
        'rol': rol,
        'nombre': f'Usuario {rol.capitalize()}'
    })


# =============================================================================
# RUTAS DE RECOLECCIÓN (Azure SQL o mock)
# =============================================================================

@app.route('/api/rutas', methods=['GET'])
@app.route('/rutas', methods=['GET'])
def get_rutas():
    """Obtiene las rutas de recoleccion desde Azure SQL o datos mock."""
    rows = db.execute_query(
        "SELECT r.id_ruta, r.nombre, r.descripcion, "
        "r.origen_lat, r.origen_lng, r.destino_lat, r.destino_lng, "
        "r.puntos_intermedios, r.dias_semana, "
        "CAST(r.hora_inicio AS VARCHAR(8)) AS hora_inicio, "
        "CAST(r.hora_fin AS VARCHAR(8)) AS hora_fin, "
        "r.estado_ruta, "
        "COUNT(rc.id_contenedor) AS num_contenedores, "
        "ROUND(SQRT(POWER(CAST(r.destino_lat AS FLOAT) - CAST(r.origen_lat AS FLOAT), 2) + "
        "POWER(CAST(r.destino_lng AS FLOAT) - CAST(r.origen_lng AS FLOAT), 2)) * 111, 2) AS distancia_km "
        "FROM RutaRecoleccion r "
        "LEFT JOIN RutaContenedor rc ON r.id_ruta = rc.id_ruta "
        "GROUP BY r.id_ruta, r.nombre, r.descripcion, "
        "r.origen_lat, r.origen_lng, r.destino_lat, r.destino_lng, "
        "r.puntos_intermedios, r.dias_semana, r.hora_inicio, r.hora_fin, "
        "r.estado_ruta "
        "ORDER BY r.nombre",
        fetchall=True
    )
    rutas = rows if rows is not None else MOCK_RUTAS
    return jsonify({'rutas': rutas})


# =============================================================================
# CONTENEDORES (Azure SQL o mock)
# =============================================================================

@app.route('/api/contenedores', methods=['GET'])
@app.route('/contenedores', methods=['GET'])
def get_contenedores():
    rows = db.execute_query(
        "SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, "
        "capacidad, estado, id_macrodistrito FROM ContenedorBasura",
        fetchall=True
    )
    contenedores = rows if rows is not None else MOCK_CONTENEDORES
    return jsonify({'contenedores': contenedores})


# =============================================================================
# REPORTES (en memoria - incidencias ciudadanas)
# =============================================================================

@app.route('/api/reportes', methods=['GET'])
@app.route('/reportes', methods=['GET'])
def get_reportes():
    """Retorna incidencias/reportes en formato compatible con el mapa."""
    reportes_formato = []
    for inc in incidencias:
        reportes_formato.append({
            'id_reporte': inc['id'],
            'latitud': inc['lat'],
            'longitud': inc['lng'],
            'direccion_texto': inc['direccion'],
            'comentarios_adicionales': inc['descripcion'],
            'foto_url': inc['foto'],
            'fecha_hora_reporte': inc['fecha'],
            'tipo_problema': inc['tipo'],
            'estado': inc['estado'],
            'prioridad': inc['prioridad'],
        })
    return jsonify({'reportes': reportes_formato})


# =============================================================================
# CIUDADANO - Perfil y EcoCréditos
# =============================================================================

@app.route('/api/citizen/profile', methods=['GET'])
def get_profile():
    balance = get_user_balance()
    return jsonify({
        'user': ciudadano_data['usuario'],
        'balance': balance,
        'movements': ciudadano_data['movimientos']
    })


@app.route('/api/map/elements', methods=['GET'])
def get_map_elements():
    # Contenedores
    rows_cont = db.execute_query(
        "SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, "
        "capacidad, estado, id_macrodistrito FROM ContenedorBasura",
        fetchall=True
    )
    contenedores = rows_cont if rows_cont is not None else MOCK_CONTENEDORES

    # Reportes
    rows_rep = db.execute_query(
        "SELECT r.id_reporte, r.latitud, r.longitud, r.direccion_texto, "
        "r.comentarios_adicionales, r.foto_url, r.fecha_hora_reporte, r.id_contenedor, "
        "tp.nombre as tipo_problema, er.nombre as estado, r.prioridad "
        "FROM Reporte r "
        "JOIN TipoProblema tp ON r.id_tipo_problema = tp.id_tipo_problema "
        "JOIN EstadoReporte er ON r.id_estado = er.id_estado",
        fetchall=True
    )
    reports = rows_rep if rows_rep is not None else []

    # Puntos de reciclaje
    rows_pts = db.execute_query(
        "SELECT id_punto, nombre, direccion, latitud, longitud, "
        "horario_atencion, telefono, tipo_punto, estado "
        "FROM PuntoReciclaje WHERE estado = 'activo'",
        fetchall=True
    )
    puntos = rows_pts if rows_pts is not None else MOCK_PUNTOS_RECICLAJE

    return jsonify({
        'containers': contenedores,
        'reports': reports,
        'recycling_points': puntos
    })


@app.route('/api/tipos-problema', methods=['GET'])
def get_tipos_problema():
    rows = db.execute_query(
        "SELECT id_tipo_problema, nombre, descripcion FROM TipoProblema",
        fetchall=True
    )
    return jsonify(rows if rows is not None else MOCK_TIPOS_PROBLEMA)


@app.route('/api/report/create', methods=['POST'])
def create_report():
    data = request.json or {}
    id_tipo = data.get('id_tipo_problema')
    lat = data.get('latitud')
    lng = data.get('longitud')

    if not id_tipo or lat is None or lng is None:
        return jsonify({'error': 'Faltan campos obligatorios'}), 400

    nuevo_id = max([i['id'] for i in incidencias], default=0) + 1
    nueva = {
        'id': nuevo_id,
        'titulo': data.get('direccion_texto', 'Nuevo reporte'),
        'tipo': 'residuos',
        'estado': 'Reportado',
        'lat': lat,
        'lng': lng,
        'direccion': data.get('direccion_texto', ''),
        'fecha': datetime.now().isoformat(),
        'foto': data.get('foto_url'),
        'prioridad': 'media',
        'asignado_a': None,
        'descripcion': data.get('comentarios_adicionales', ''),
        'macrodistrito': 'Centro'
    }
    incidencias.append(nueva)
    balance = get_user_balance()
    return jsonify({'message': 'Reporte guardado exitosamente', 'credits_earned': 0, 'new_balance': balance}), 201


@app.route('/api/report/container-status', methods=['POST'])
def report_container_status():
    data = request.json or {}
    id_contenedor = data.get('id_contenedor')
    nuevo_estado = data.get('estado')

    if not id_contenedor or not nuevo_estado:
        return jsonify({'error': 'Faltan id_contenedor o estado'}), 400

    # Actualizar en mock si no hay BD
    for c in MOCK_CONTENEDORES:
        if c['id_contenedor'] == id_contenedor:
            c['estado'] = nuevo_estado

    credits = 50
    ciudadano_data['movimientos'].insert(0, {
        'id_movimiento': len(ciudadano_data['movimientos']) + 1,
        'tipo': 'ingreso',
        'concepto': 'reporte_valido',
        'monto': credits,
        'fecha_hora': datetime.now().isoformat(),
        'descripcion': f"Reporto estado '{nuevo_estado}' del contenedor #{id_contenedor}"
    })

    return jsonify({
        'message': f'Contenedor reportado como {nuevo_estado} exitosamente',
        'credits_earned': credits,
        'new_balance': get_user_balance(),
        'container_id': id_contenedor,
        'container_state': nuevo_estado
    })


@app.route('/api/store/items', methods=['GET'])
def get_store_items():
    categories = [
        {'id_categoria': 1, 'nombre': 'Transporte', 'descripcion': 'Bonos de transporte'},
        {'id_categoria': 2, 'nombre': 'Alimentacion', 'descripcion': 'Descuentos en mercados'},
        {'id_categoria': 3, 'nombre': 'Medioambiente', 'descripcion': 'Productos ecologicos'},
    ]
    return jsonify({'categories': categories, 'items': MOCK_ITEMS_CANJE})


@app.route('/api/store/redeem', methods=['POST'])
def redeem_reward():
    data = request.json or {}
    id_item = data.get('id_item')
    id_punto = data.get('id_punto')

    if not id_item or not id_punto:
        return jsonify({'error': 'Faltan id_item o id_punto'}), 400

    item = next((i for i in MOCK_ITEMS_CANJE if i['id_item'] == id_item and i['activo']), None)
    if not item:
        return jsonify({'error': 'Item no disponible'}), 404

    if item['stock'] <= 0:
        return jsonify({'error': 'Stock agotado'}), 400

    balance = get_user_balance()
    if balance < item['costo_creditos']:
        return jsonify({'error': 'EcoCreditos insuficientes'}), 400

    validation_code = f"VAL-{uuid.uuid4().hex[:8].upper()}"
    item['stock'] -= 1

    ciudadano_data['movimientos'].insert(0, {
        'id_movimiento': len(ciudadano_data['movimientos']) + 1,
        'tipo': 'egreso',
        'concepto': 'canje',
        'monto': item['costo_creditos'],
        'fecha_hora': datetime.now().isoformat(),
        'descripcion': f"Canje de recompensa: {item['nombre']}"
    })

    ciudadano_data['canjes'].insert(0, {
        'id_canje': len(ciudadano_data['canjes']) + 1,
        'fecha_solicitud': datetime.now().isoformat(),
        'codigo_validacion': validation_code,
        'estado_canje': 'solicitado',
        'item_nombre': item['nombre'],
        'costo_creditos': item['costo_creditos'],
        'item_desc': item['descripcion'],
        'punto_nombre': f"Punto #{id_punto}"
    })

    return jsonify({
        'message': 'Canje realizado con exito',
        'validation_code': validation_code,
        'cost': item['costo_creditos'],
        'new_balance': get_user_balance()
    })


@app.route('/api/citizen/canjes', methods=['GET'])
def get_user_canjes():
    return jsonify(ciudadano_data['canjes'])


@app.route('/api/reciclar', methods=['POST'])
def submit_recycling():
    data = request.json or {}
    id_punto = data.get('id_punto')
    materiales = data.get('materiales')
    peso_kg = data.get('peso_kg')

    if not id_punto or not materiales or peso_kg is None or float(peso_kg) <= 0:
        return jsonify({'error': 'Faltan campos requeridos o peso invalido'}), 400

    peso_kg = float(peso_kg)
    credits = int(peso_kg * 100)

    ciudadano_data['movimientos'].insert(0, {
        'id_movimiento': len(ciudadano_data['movimientos']) + 1,
        'tipo': 'ingreso',
        'concepto': 'entrega_residuos',
        'monto': credits,
        'fecha_hora': datetime.now().isoformat(),
        'descripcion': f"Entrega de {peso_kg} kg de {materiales} en Punto #{id_punto}"
    })

    return jsonify({
        'message': 'Residuos entregados correctamente',
        'credits_earned': credits,
        'new_balance': get_user_balance()
    }), 201


@app.route('/api/upload', methods=['POST'])
def upload_image():
    if 'photo' not in request.files:
        return jsonify({'error': 'Archivo no enviado'}), 400
    file = request.files['photo']
    if file.filename == '':
        return jsonify({'error': 'Nombre vacio'}), 400
    filename = secure_filename(file.filename)
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    file.save(os.path.join(app.config['UPLOAD_FOLDER'], unique_name))
    return jsonify({'foto_url': f"/api/uploads/{unique_name}", 'message': 'Imagen subida'})


@app.route('/api/uploads/<filename>')
def serve_upload(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


# =============================================================================
# GAMLP - Dashboard y gestión
# =============================================================================

@app.route('/gamlp/dashboard', methods=['GET'])
def gamlp_dashboard():
    total = len(incidencias)
    criticos = len([i for i in incidencias if i['prioridad'] == 'alta'])
    atendidos = len([i for i in incidencias if i['estado'] == 'Atendido'])
    reportados = len([i for i in incidencias if i['estado'] == 'Reportado'])

    # Rutas activas desde BD o mock
    rows = db.execute_query(
        "SELECT COUNT(*) as total FROM RutaRecoleccion WHERE estado_ruta = 'activa'",
        fetchone=True
    )
    rutas_activas = rows['total'] if rows else len([r for r in MOCK_RUTAS if r['estado_ruta'] == 'activa'])

    return jsonify({
        'indicadores': {
            'total_incidencias': total,
            'incidencias_criticas': criticos,
            'incidencias_atendidas': atendidos,
            'incidencias_reportadas': reportados,
            'rutas_activas': rutas_activas,
            'contenedores_activos': len([c for c in MOCK_CONTENEDORES if c['estado'] == 'Activo']),
            'tasa_atencion': round((atendidos / total * 100) if total > 0 else 0, 1)
        }
    })


@app.route('/gamlp/zonas-criticas', methods=['GET'])
def gamlp_zonas_criticas():
    zonas = {}
    for inc in incidencias:
        macro = inc.get('macrodistrito', 'Desconocido')
        if macro not in zonas:
            zonas[macro] = {'macrodistrito': macro, 'total': 0, 'criticos': 0}
        zonas[macro]['total'] += 1
        if inc['prioridad'] == 'alta':
            zonas[macro]['criticos'] += 1

    lista = sorted(zonas.values(), key=lambda z: z['criticos'], reverse=True)
    return jsonify({'zonas_criticas': lista})


@app.route('/gamlp/reportes', methods=['GET'])
def gamlp_reportes():
    return jsonify({'reportes': incidencias})


@app.route('/gamlp/priorizar/<int:inc_id>', methods=['PUT'])
def gamlp_priorizar(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    inc['prioridad'] = 'alta'
    inc['estado'] = 'Priorizado'
    return jsonify({'message': 'Incidencia priorizada', 'incidencia': inc})


# =============================================================================
# LA PAZ LIMPIA - Módulo operativo
# =============================================================================

@app.route('/lapazlimpia/incidencias', methods=['GET'])
def lpl_get_incidencias():
    return jsonify({'incidencias': incidencias})


@app.route('/lapazlimpia/actualizar/<int:inc_id>', methods=['PUT'])
def lpl_actualizar_incidencia(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404

    data = request.json or {}
    nuevo_estado = data.get('estado')
    if nuevo_estado:
        inc['estado'] = nuevo_estado
    if 'asignado_a' in data:
        inc['asignado_a'] = data['asignado_a']
    if 'observaciones' in data:
        inc['descripcion'] = data['observaciones']

    return jsonify({'message': f'Estado actualizado a {nuevo_estado}', 'incidencia': inc})


@app.route('/lapazlimpia/registrar-atencion', methods=['POST'])
def lpl_registrar_atencion():
    data = request.json or {}
    reporte_id = data.get('reporte_id')
    observaciones = data.get('observaciones', '')

    if not reporte_id:
        return jsonify({'error': 'Falta reporte_id'}), 400

    try:
        reporte_id = int(reporte_id)
    except (ValueError, TypeError):
        return jsonify({'error': 'reporte_id invalido'}), 400

    inc = next((i for i in incidencias if i['id'] == reporte_id), None)
    if not inc:
        return jsonify({'error': 'Reporte no encontrado'}), 404

    inc['estado'] = 'Atendido'
    inc['descripcion'] = observaciones or inc['descripcion']
    return jsonify({'message': 'Atencion registrada correctamente', 'incidencia': inc})


# =============================================================================
# ESTADÍSTICAS (para el módulo GAMLP original del cod/frontend)
# =============================================================================

@app.route('/api/stats', methods=['GET'])
def get_stats():
    return jsonify({
        'total': len(incidencias),
        'reported': len([i for i in incidencias if i['estado'] == 'Reportado']),
        'review': len([i for i in incidencias if i['estado'] == 'En revision']),
        'prioritized': len([i for i in incidencias if i['estado'] == 'Priorizado']),
        'attended': len([i for i in incidencias if i['estado'] == 'Atendido']),
        'avgTime': 24
    })


# =============================================================================
# INCIDENCIAS (endpoints del formato anterior cod/backend)
# =============================================================================

@app.route('/api/incidents', methods=['GET'])
def get_incidents():
    status = request.args.get('status', 'all')
    result = []
    for i in incidencias:
        item = {
            'id': i['id'], 'title': i['titulo'], 'type': i['tipo'],
            'status': i['estado'].lower().replace(' ', '_'),
            'lat': i['lat'], 'lng': i['lng'],
            'address': i['direccion'], 'date': i['fecha'],
            'photo': i['foto'], 'priority': i['prioridad'],
            'assignedTo': i['asignado_a'], 'description': i['descripcion']
        }
        result.append(item)
    if status != 'all':
        result = [r for r in result if r['status'] == status]
    return jsonify(result)


@app.route('/api/incidents', methods=['POST'])
def create_incident():
    data = request.json or {}
    nuevo_id = max([i['id'] for i in incidencias], default=0) + 1
    nueva = {
        'id': nuevo_id,
        'titulo': data.get('title', 'Nueva incidencia'),
        'tipo': data.get('type', 'residuos'),
        'estado': 'Reportado',
        'lat': data.get('lat', -16.5),
        'lng': data.get('lng', -68.12),
        'direccion': data.get('address', ''),
        'fecha': datetime.now().isoformat(),
        'foto': data.get('photo'),
        'prioridad': 'media',
        'asignado_a': None,
        'descripcion': data.get('description', ''),
        'macrodistrito': 'Centro'
    }
    incidencias.append(nueva)
    return jsonify({'id': nuevo_id, **data}), 201


@app.route('/api/incidents/<int:inc_id>', methods=['GET'])
def get_incident(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(inc)


@app.route('/api/incidents/<int:inc_id>', methods=['PUT'])
def update_incident(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Not found'}), 404
    data = request.json or {}
    for k, v in data.items():
        if k in ['estado', 'prioridad', 'asignado_a', 'descripcion']:
            inc[k] = v
    return jsonify(inc)


# =============================================================================
# MAIN
# =============================================================================

if __name__ == '__main__':
    print("=" * 60)
    print(" EcoCréditos LP - Backend Unificado")
    print(" http://localhost:5000")
    print("=" * 60)
    print(" Endpoints disponibles:")
    print("   POST /auth/login          - Login por rol")
    print("   GET  /api/rutas           - Rutas de recoleccion")
    print("   GET  /api/contenedores    - Contenedores")
    print("   GET  /api/reportes        - Reportes/Incidencias")
    print("   GET  /gamlp/dashboard     - Dashboard GAMLP")
    print("   GET  /lapazlimpia/incidencias - Modulo operativo")
    print("   GET  /api/citizen/profile - Perfil ciudadano")
    print("   GET  /api/map/elements    - Elementos del mapa")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5000)
