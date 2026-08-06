"""
RutAyni - Backend Unificado v2.0
========================================
Módulos:
  1. Auth         → Login simple por rol
  2. Ciudadano    → RutAyni, reportes, contenedores, tienda
  3. GAMLP        → Dashboard admin, zonas críticas, analytics
  4. Operativo    → Módulo La Paz Limpia, incidencias, atención
  5. Rutas        → Mapa de rutas de recolección (Azure SQL)
  6. Analytics    → Estadísticas y predicciones

Puerto: 5000
"""

import os
import uuid
import json
import logging
import logging
import random
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

load_dotenv(Path(__file__).resolve().parent / '.env')

import db  # módulo de conexión Azure SQL (con fallback a datos mock)
import db_seeder # Módulo para generar datos simulados y rutas

# ─── Logging ────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)
logger = logging.getLogger('rutayni')

# ─── App ─────────────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

VERSION = "2.0.0"

# =============================================================================
# DATOS EN MEMORIA (demo hackathon - fallback cuando Azure SQL no disponible)
# =============================================================================

incidencias = [
    {
        'id': 1, 'titulo': 'Basura acumulada en Zona Central',
        'tipo': 'residuos', 'estado': 'Reportado',
        'lat': -16.4897, 'lng': -68.1193,
        'direccion': 'Calle Mercado esq. Camacho',
        'fecha': '2024-07-20', 'foto': None,
        'prioridad': 'alta', 'asignado_a': None,
        'descripcion': 'Basura sin recolectar por mas de 3 dias',
        'macrodistrito': 'Centro'
    },
    {
        'id': 2, 'titulo': 'Punto crítico de contaminación',
        'tipo': 'contaminacion', 'estado': 'En revision',
        'lat': -16.4950, 'lng': -68.1350,
        'direccion': 'Río Choqueyapu',
        'fecha': '2024-07-19', 'foto': None,
        'prioridad': 'alta', 'asignado_a': 'Jose Garcia',
        'descripcion': 'Vertido de residuos líquidos al río',
        'macrodistrito': 'Cotahuma'
    },
    {
        'id': 3, 'titulo': 'Vía bloqueada por escombros',
        'tipo': 'escombros', 'estado': 'Atendido',
        'lat': -16.4750, 'lng': -68.1100,
        'direccion': 'Avenida Arce',
        'fecha': '2024-07-18', 'foto': None,
        'prioridad': 'media', 'asignado_a': 'Maria Lopez',
        'descripcion': 'Escombros de construcción bloqueando la vía',
        'macrodistrito': 'San Antonio'
    },
    {
        'id': 4, 'titulo': 'Contenedor lleno en Miraflores',
        'tipo': 'residuos', 'estado': 'Priorizado',
        'lat': -16.5020, 'lng': -68.1050,
        'direccion': 'Av. Bush, Miraflores',
        'fecha': '2024-07-21', 'foto': None,
        'prioridad': 'alta', 'asignado_a': None,
        'descripcion': 'Contenedor sin vaciarse desde hace 2 días',
        'macrodistrito': 'Periferica'
    },
    {
        'id': 5, 'titulo': 'Residuos en vía pública - Sopocachi',
        'tipo': 'residuos', 'estado': 'Reportado',
        'lat': -16.5100, 'lng': -68.1200,
        'direccion': 'Calle Fernando Guachalla',
        'fecha': '2024-07-21', 'foto': None,
        'prioridad': 'media', 'asignado_a': None,
        'descripcion': 'Acumulación de bolsas de basura',
        'macrodistrito': 'Cotahuma'
    },
]

MOCK_CONTENEDORES = [
    {'id_contenedor': 1, 'codigo_qr': 'CB-001', 'ubicacion_lat': -16.4897, 'ubicacion_lng': -68.1193, 'capacidad': '240L', 'estado': 'Activo', 'id_macrodistrito': 1},
    {'id_contenedor': 2, 'codigo_qr': 'CB-002', 'ubicacion_lat': -16.4950, 'ubicacion_lng': -68.1350, 'capacidad': '240L', 'estado': 'Lleno', 'id_macrodistrito': 2},
    {'id_contenedor': 3, 'codigo_qr': 'CB-003', 'ubicacion_lat': -16.4750, 'ubicacion_lng': -68.1100, 'capacidad': '360L', 'estado': 'Medio', 'id_macrodistrito': 3},
    {'id_contenedor': 4, 'codigo_qr': 'CB-004', 'ubicacion_lat': -16.5020, 'ubicacion_lng': -68.1050, 'capacidad': '240L', 'estado': 'Activo', 'id_macrodistrito': 4},
    {'id_contenedor': 5, 'codigo_qr': 'CB-005', 'ubicacion_lat': -16.5100, 'ubicacion_lng': -68.1200, 'capacidad': '360L', 'estado': 'Activo', 'id_macrodistrito': 5},
]

MOCK_RUTAS = [
    {
        'id_ruta': 1, 'nombre': 'Centro Histórico',
        'descripcion': 'Ruta de recolección del centro de La Paz',
        'origen_lat': -16.4952, 'origen_lng': -68.1351,
        'destino_lat': -16.5001, 'destino_lng': -68.1275,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.134,-16.496],[-68.132,-16.498]]}',
        'dias_semana': 'Lun,Mar,Mie,Jue,Vie',
        'hora_inicio': '06:00:00', 'hora_fin': '14:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 5, 'distancia_km': 1.23
    },
    {
        'id_ruta': 2, 'nombre': 'Miraflores',
        'descripcion': 'Ruta de recolección zona Miraflores',
        'origen_lat': -16.5020, 'origen_lng': -68.1050,
        'destino_lat': -16.5100, 'destino_lng': -68.0980,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.103,-16.504],[-68.101,-16.507]]}',
        'dias_semana': 'Lun,Mie,Vie',
        'hora_inicio': '07:00:00', 'hora_fin': '15:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 3, 'distancia_km': 0.98
    },
    {
        'id_ruta': 3, 'nombre': 'Sopocachi',
        'descripcion': 'Ruta de recolección zona Sopocachi',
        'origen_lat': -16.5100, 'origen_lng': -68.1200,
        'destino_lat': -16.5200, 'destino_lng': -68.1150,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.119,-16.513],[-68.117,-16.516]]}',
        'dias_semana': 'Mar,Jue,Sab',
        'hora_inicio': '06:30:00', 'hora_fin': '13:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 4, 'distancia_km': 1.45
    },
    {
        'id_ruta': 4, 'nombre': 'San Antonio',
        'descripcion': 'Ruta de recolección zona San Antonio',
        'origen_lat': -16.4750, 'origen_lng': -68.1100,
        'destino_lat': -16.4820, 'destino_lng': -68.1020,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.108,-16.477],[-68.105,-16.479]]}',
        'dias_semana': 'Lun,Mar,Mie,Jue,Vie,Sab',
        'hora_inicio': '05:30:00', 'hora_fin': '12:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 6, 'distancia_km': 1.67
    },
    {
        'id_ruta': 5, 'nombre': 'Obrajes',
        'descripcion': 'Ruta de recolección Zona Sur - Obrajes',
        'origen_lat': -16.5250, 'origen_lng': -68.1100,
        'destino_lat': -16.5350, 'destino_lng': -68.1000,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.108,-16.528],[-68.105,-16.530],[-68.102,-16.532]]}',
        'dias_semana': 'Lun,Mie,Vie',
        'hora_inicio': '06:00:00', 'hora_fin': '14:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 8, 'distancia_km': 2.1
    },
    {
        'id_ruta': 6, 'nombre': 'Calacoto',
        'descripcion': 'Ruta de recolección Zona Sur - Calacoto',
        'origen_lat': -16.5350, 'origen_lng': -68.0900,
        'destino_lat': -16.5450, 'destino_lng': -68.0800,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.088,-16.538],[-68.085,-16.540],[-68.083,-16.542]]}',
        'dias_semana': 'Mar,Jue,Sab',
        'hora_inicio': '07:00:00', 'hora_fin': '15:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 10, 'distancia_km': 2.5
    },
    {
        'id_ruta': 7, 'nombre': 'Max Paredes',
        'descripcion': 'Ruta de recolección Zona Max Paredes (Cementerio)',
        'origen_lat': -16.4900, 'origen_lng': -68.1450,
        'destino_lat': -16.4980, 'destino_lng': -68.1550,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.148,-16.492],[-68.150,-16.494],[-68.152,-16.496]]}',
        'dias_semana': 'Lun,Mar,Mie,Jue,Vie,Sab',
        'hora_inicio': '05:00:00', 'hora_fin': '13:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 7, 'distancia_km': 1.8
    },
    {
        'id_ruta': 8, 'nombre': 'Cotahuma',
        'descripcion': 'Ruta de recolección Zona Cotahuma',
        'origen_lat': -16.5050, 'origen_lng': -68.1400,
        'destino_lat': -16.5150, 'destino_lng': -68.1300,
        'puntos_intermedios': '{"type":"LineString","coordinates":[[-68.138,-16.508],[-68.135,-16.510],[-68.133,-16.512]]}',
        'dias_semana': 'Lun,Mie,Vie',
        'hora_inicio': '08:00:00', 'hora_fin': '16:00:00',
        'estado_ruta': 'activa', 'num_contenedores': 5, 'distancia_km': 1.5
    },
]

MOCK_PUNTOS_RECICLAJE = [
    {'id_punto': 1, 'nombre': 'EcoPoint Centro', 'direccion': 'Plaza Murillo 123', 'latitud': -16.4975, 'longitud': -68.1335, 'horario_atencion': '08:00-18:00', 'telefono': '72345678', 'tipo_punto': 'reciclaje', 'estado': 'activo'},
    {'id_punto': 2, 'nombre': 'EcoPoint Miraflores', 'direccion': 'Av. Bush 456', 'latitud': -16.5010, 'longitud': -68.1070, 'horario_atencion': '09:00-17:00', 'telefono': '72345679', 'tipo_punto': 'reciclaje', 'estado': 'activo'},
    {'id_punto': 3, 'nombre': 'EcoPoint Sopocachi', 'direccion': 'Calle 6 de Agosto 789', 'latitud': -16.5080, 'longitud': -68.1190, 'horario_atencion': '07:30-16:30', 'telefono': '72345680', 'tipo_punto': 'reciclaje', 'estado': 'activo'},
]

MOCK_TIPOS_PROBLEMA = [
    {'id_tipo_problema': 1, 'nombre': 'Contenedor Lleno', 'descripcion': 'El contenedor está lleno'},
    {'id_tipo_problema': 2, 'nombre': 'Basura Acumulada', 'descripcion': 'Acumulación de basura en vía pública'},
    {'id_tipo_problema': 3, 'nombre': 'Contenedor Dañado', 'descripcion': 'El contenedor está dañado'},
    {'id_tipo_problema': 4, 'nombre': 'Escombros', 'descripcion': 'Escombros en vía pública'},
    {'id_tipo_problema': 5, 'nombre': 'Líquidos Peligrosos', 'descripcion': 'Vertido de líquidos peligrosos'},
]

ciudadano_data = {
    'usuario': {'id_usuario': 1, 'nombre_completo': 'Juan Pérez', 'correo': 'juan@lapaz.bo', 'celular': '70000001', 'rol': 'ciudadano'},
    'balance': 150,
    'movimientos': [
        {'id_movimiento': 1, 'tipo': 'ingreso', 'concepto': 'reporte_valido', 'monto': 50, 'fecha_hora': '2024-07-19T10:00:00', 'descripcion': 'Reportó estado Lleno del contenedor CB-001'},
        {'id_movimiento': 2, 'tipo': 'ingreso', 'concepto': 'entrega_residuos', 'monto': 100, 'fecha_hora': '2024-07-18T09:00:00', 'descripcion': 'Entrega de 1.0 kg de Botellas PET en EcoPoint Centro'},
    ],
    'canjes': []
}

MOCK_ITEMS_CANJE = [
    {'id_item': 1, 'id_categoria': 1, 'nombre': 'Bono de transporte', 'descripcion': 'Bono Bs. 10 para transporte público', 'costo_creditos': 100, 'stock': 50, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Transporte'},
    {'id_item': 2, 'id_categoria': 2, 'nombre': 'Descuento en mercado', 'descripcion': '10% descuento en mercado municipal', 'costo_creditos': 200, 'stock': 30, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Alimentación'},
    {'id_item': 3, 'id_categoria': 3, 'nombre': 'Árbol nativo', 'descripcion': 'Un árbol nativo de Bolivia para plantar', 'costo_creditos': 300, 'stock': 20, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Medioambiente'},
    {'id_item': 4, 'id_categoria': 1, 'nombre': 'Pase diario Teleférico', 'descripcion': 'Pase gratis para el teleférico urbano', 'costo_creditos': 150, 'stock': 40, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Transporte'},
    {'id_item': 5, 'id_categoria': 4, 'nombre': 'Kit de compostaje', 'descripcion': 'Kit básico para compostaje en casa', 'costo_creditos': 400, 'stock': 15, 'imagen_url': None, 'activo': 1, 'categoria_nombre': 'Hogar'},
]

# =============================================================================
# HELPERS
# =============================================================================

def get_user_balance():
    total = 0
    for m in ciudadano_data['movimientos']:
        total += m['monto'] if m['tipo'] == 'ingreso' else -m['monto']
    return max(0, total)


def incidencia_to_dict(inc):
    return {
        'id': inc['id'],
        'title': inc['titulo'],
        'type': inc['tipo'],
        'status': inc['estado'].lower().replace(' ', '_'),
        'lat': inc['lat'],
        'lng': inc['lng'],
        'address': inc['direccion'],
        'date': inc['fecha'],
        'photo': inc['foto'],
        'priority': inc['prioridad'],
        'assignedTo': inc['asignado_a'],
        'description': inc['descripcion'],
        'macrodistrito': inc.get('macrodistrito', 'Centro'),
    }


# =============================================================================
# HEALTH CHECK
# =============================================================================

@app.route('/health', methods=['GET'])
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'version': VERSION,
        'db_connected': db.is_db_available(),
        'timestamp': datetime.now().isoformat()
    })


# =============================================================================
# AUTH
# =============================================================================

@app.route('/auth/login', methods=['POST'])
@app.route('/api/auth/login', methods=['POST'])
def auth_login():
    data = request.json or {}
    usuario_id = data.get('usuario_id') or f"user_{uuid.uuid4().hex[:8]}"
    rol = data.get('rol', 'ciudadano')

    roles_validos = ['ciudadano', 'gamlp', 'lapazlimpia']
    if rol not in roles_validos:
        return jsonify({'error': 'Rol no válido', 'roles_validos': roles_validos}), 400

    token = f"token_{rol}_{usuario_id}_{uuid.uuid4().hex[:12]}"
    nombres = {
        'ciudadano': 'Juan Pérez',
        'gamlp': 'Admin GAMLP',
        'lapazlimpia': 'Operador La Paz Limpia'
    }

    logger.info(f"Login: rol={rol} usuario_id={usuario_id}")
    return jsonify({
        'token': token,
        'usuario_id': usuario_id,
        'rol': rol,
        'nombre': nombres.get(rol, f'Usuario {rol}'),
        'avatar': None
    })


# =============================================================================
# RUTAS DE RECOLECCIÓN
# =============================================================================

@app.route('/api/rutas', methods=['GET'])
@app.route('/rutas', methods=['GET'])
def get_rutas():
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
        "r.puntos_intermedios, r.dias_semana, r.hora_inicio, r.hora_fin, r.estado_ruta "
        "ORDER BY r.nombre",
        fetchall=True
    )
    rutas = rows if rows is not None else MOCK_RUTAS
    return jsonify({'rutas': rutas, 'total': len(rutas)})


# =============================================================================
# CONTENEDORES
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
    return jsonify({'contenedores': contenedores, 'total': len(contenedores)})


# =============================================================================
# MAPA - Elementos combinados
# =============================================================================

@app.route('/api/map/elements', methods=['GET'])
def get_map_elements():
    rows_cont = db.execute_query(
        "SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, "
        "capacidad, estado, id_macrodistrito FROM ContenedorBasura",
        fetchall=True
    )
    contenedores = rows_cont if rows_cont is not None else MOCK_CONTENEDORES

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


# =============================================================================
# SIMULACIÓN E INTELIGENCIA ARTIFICIAL (IA)
# =============================================================================

@app.route('/api/seed', methods=['POST'])
def seed_database():
    """Genera datos simulados (contenedores) usando db_seeder"""
    global MOCK_CONTENEDORES
    nuevos_contenedores = db_seeder.generate_mock_containers(30)
    # Evitar duplicados y mezclar con los existentes
    MOCK_CONTENEDORES.extend(nuevos_contenedores)
    return jsonify({
        'message': 'Base de datos simulada poblada exitosamente',
        'nuevos_contenedores': len(nuevos_contenedores),
        'total': len(MOCK_CONTENEDORES)
    })

@app.route('/api/simular-ruta', methods=['POST'])
def simular_ruta():
    """Calcula la ruta óptima para recoger basura de contenedores llenos usando TSP"""
    data = request.json or {}
    start_lat = data.get('start_lat', db_seeder.LAT_CENTER)
    start_lng = data.get('start_lng', db_seeder.LNG_CENTER)
    
    # Obtener contenedores
    rows_cont = db.execute_query(
        "SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, "
        "capacidad, estado, id_macrodistrito FROM ContenedorBasura",
        fetchall=True
    )
    contenedores = rows_cont if rows_cont is not None else MOCK_CONTENEDORES
    
    ruta_optima = db_seeder.simulate_optimal_route(contenedores, start_lat, start_lng)
    
    if not ruta_optima:
        return jsonify({'message': 'No hay contenedores llenos para recoger', 'ruta': []}), 200
        
    return jsonify({
        'message': 'Ruta óptima calculada',
        'puntos_a_visitar': len(ruta_optima),
        'ruta': ruta_optima
    })


# =============================================================================
# CHATBOT / LLM WEBHOOK (Simulación)
# =============================================================================

@app.route('/api/webhook/chatbot', methods=['POST'])
def chatbot_webhook():
    """
    Simula la recepción de un mensaje de WhatsApp/Telegram (datos no estructurados).
    Simula el uso de un LLM (ej. Gemini o GPT-4 Vision) para parsear el mensaje/imagen.
    """
    data = request.json or {}
    mensaje_texto = data.get('mensaje', '').lower()
    tiene_imagen = data.get('tiene_imagen', False)
    tiene_audio = data.get('tiene_audio', False)

    # Simulación del razonamiento del LLM
    print(f"[LLM] Analizando datos no estructurados... Texto: '{mensaje_texto}', Img: {tiene_imagen}, Audio: {tiene_audio}")
    
    # Valores extraídos por la "IA"
    tipo_problema = 'residuos' # Por defecto
    prioridad = 'media'
    descripcion_generada = "Reporte procesado vía Chatbot."
    lat_estimada = -16.495 + (random.random() * 0.02 - 0.01) # Simula extracción de ubicación o ubicación por GPS
    lng_estimada = -68.135 + (random.random() * 0.02 - 0.01)

    if tiene_imagen:
        print("[LLM Vision] Imagen detectada. Se observan bolsas negras y escombros desbordando un contenedor.")
        tipo_problema = 'residuos'
        prioridad = 'alta'
        descripcion_generada = "LLM Vision: Imagen analizada. Contenedor rebalsando con basura y escombros."
    elif tiene_audio:
        print("[LLM Speech-to-Text] Audio transcrito: 'hay demasiada basura en la esquina y huele terrible'.")
        tipo_problema = 'contaminacion'
        prioridad = 'alta'
        descripcion_generada = "LLM Audio: Ciudadano reporta acumulación severa y mal olor."
    else:
        # NLP básico sobre el texto
        if 'escombro' in mensaje_texto:
            tipo_problema = 'escombros'
            prioridad = 'alta'
        elif 'huele' in mensaje_texto or 'contaminacion' in mensaje_texto:
            tipo_problema = 'contaminacion'
            prioridad = 'alta'
        elif 'lleno' in mensaje_texto:
            tipo_problema = 'residuos'

        descripcion_generada = f"LLM NLP: Texto analizado. ({mensaje_texto})"

    # Insertar en el sistema (Simulando la base de datos de incidencias)
    nuevo_id = max([i['id'] for i in incidencias], default=0) + 1
    nueva_incidencia = {
        'id': nuevo_id,
        'titulo': f'Reporte Chatbot ({tipo_problema.capitalize()})',
        'tipo': tipo_problema,
        'estado': 'Reportado',
        'lat': lat_estimada,
        'lng': lng_estimada,
        'direccion': 'Dirección extraída por GPS/LLM',
        'fecha': datetime.now().isoformat(),
        'foto': None,
        'prioridad': prioridad,
        'asignado_a': None,
        'descripcion': descripcion_generada,
        'macrodistrito': 'Centro'
    }
    
    incidencias.insert(0, nueva_incidencia)
    
    return jsonify({
        'message': 'Mensaje analizado por IA y reporte creado exitosamente',
        'llm_analysis': {
            'tipo_detectado': tipo_problema,
            'prioridad_asignada': prioridad,
            'descripcion_extraida': descripcion_generada
        },
        'reporte': incidencia_to_dict(nueva_incidencia)
    }), 201


# =============================================================================
# REPORTES / INCIDENCIAS
# =============================================================================

@app.route('/api/reportes', methods=['GET'])
@app.route('/reportes', methods=['GET'])
def get_reportes():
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
        return jsonify({'error': 'Faltan campos obligatorios: id_tipo_problema, latitud, longitud'}), 400

    nuevo_id = max([i['id'] for i in incidencias], default=0) + 1
    nueva = {
        'id': nuevo_id,
        'titulo': data.get('direccion_texto', 'Nuevo reporte'),
        'tipo': 'residuos',
        'estado': 'Reportado',
        'lat': lat, 'lng': lng,
        'direccion': data.get('direccion_texto', ''),
        'fecha': datetime.now().isoformat(),
        'foto': data.get('foto_url'),
        'prioridad': 'media',
        'asignado_a': None,
        'descripcion': data.get('comentarios_adicionales', ''),
        'macrodistrito': 'Centro'
    }
    incidencias.append(nueva)
    return jsonify({'message': 'Reporte guardado exitosamente', 'id_reporte': nuevo_id, 'credits_earned': 0, 'new_balance': get_user_balance()}), 201


@app.route('/api/report/container-status', methods=['POST'])
def report_container_status():
    data = request.json or {}
    id_contenedor = data.get('id_contenedor')
    nuevo_estado = data.get('estado')

    if not id_contenedor or not nuevo_estado:
        return jsonify({'error': 'Faltan id_contenedor o estado'}), 400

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
        'descripcion': f"Reportó estado '{nuevo_estado}' del contenedor #{id_contenedor}"
    })

    return jsonify({
        'message': f'Contenedor reportado como {nuevo_estado} exitosamente',
        'credits_earned': credits,
        'new_balance': get_user_balance(),
        'container_id': id_contenedor,
        'container_state': nuevo_estado
    })


# =============================================================================
# CIUDADANO - Perfil y RutAyni
# =============================================================================

@app.route('/api/citizen/profile', methods=['GET'])
def get_profile():
    balance = get_user_balance()
    return jsonify({
        'user': ciudadano_data['usuario'],
        'balance': balance,
        'movements': ciudadano_data['movimientos'][:20]  # últimos 20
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
        return jsonify({'error': 'Faltan campos requeridos o peso inválido'}), 400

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


# =============================================================================
# TIENDA (Canjes)
# =============================================================================

@app.route('/api/store/items', methods=['GET'])
def get_store_items():
    categories = [
        {'id_categoria': 1, 'nombre': 'Transporte', 'descripcion': 'Bonos de transporte público'},
        {'id_categoria': 2, 'nombre': 'Alimentación', 'descripcion': 'Descuentos en mercados'},
        {'id_categoria': 3, 'nombre': 'Medioambiente', 'descripcion': 'Productos y acciones ecológicas'},
        {'id_categoria': 4, 'nombre': 'Hogar', 'descripcion': 'Artículos para el hogar sostenible'},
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
        return jsonify({'error': 'RutAyni insuficientes', 'balance': balance, 'required': item['costo_creditos']}), 400

    validation_code = f"VAL-{uuid.uuid4().hex[:8].upper()}"
    item['stock'] -= 1

    ciudadano_data['movimientos'].insert(0, {
        'id_movimiento': len(ciudadano_data['movimientos']) + 1,
        'tipo': 'egreso',
        'concepto': 'canje',
        'monto': item['costo_creditos'],
        'fecha_hora': datetime.now().isoformat(),
        'descripcion': f"Canje: {item['nombre']}"
    })

    ciudadano_data['canjes'].insert(0, {
        'id_canje': len(ciudadano_data['canjes']) + 1,
        'fecha_solicitud': datetime.now().isoformat(),
        'codigo_validacion': validation_code,
        'estado_canje': 'solicitado',
        'item_nombre': item['nombre'],
        'costo_creditos': item['costo_creditos'],
        'item_desc': item['descripcion'],
        'punto_nombre': f"EcoPoint #{id_punto}"
    })

    return jsonify({
        'message': 'Canje realizado con éxito',
        'validation_code': validation_code,
        'cost': item['costo_creditos'],
        'new_balance': get_user_balance()
    })


# =============================================================================
# UPLOADS
# =============================================================================

@app.route('/api/upload', methods=['POST'])
def upload_image():
    if 'photo' not in request.files:
        return jsonify({'error': 'Archivo no enviado'}), 400
    file = request.files['photo']
    if file.filename == '':
        return jsonify({'error': 'Nombre vacío'}), 400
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

@app.route('/api/gamlp/dashboard', methods=['GET'])
@app.route('/gamlp/dashboard', methods=['GET'])
def gamlp_dashboard():
    total = len(incidencias)
    criticos = len([i for i in incidencias if i['prioridad'] == 'alta'])
    atendidos = len([i for i in incidencias if i['estado'] == 'Atendido'])
    reportados = len([i for i in incidencias if i['estado'] == 'Reportado'])
    en_revision = len([i for i in incidencias if i['estado'] == 'En revision'])
    priorizados = len([i for i in incidencias if i['estado'] == 'Priorizado'])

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
            'incidencias_en_revision': en_revision,
            'incidencias_priorizadas': priorizados,
            'rutas_activas': rutas_activas,
            'contenedores_activos': len([c for c in MOCK_CONTENEDORES if c['estado'] == 'Activo']),
            'tasa_atencion': round((atendidos / total * 100) if total > 0 else 0, 1),
            'creditos_emitidos': get_user_balance(),
        }
    })


@app.route('/api/gamlp/zonas-criticas', methods=['GET'])
@app.route('/gamlp/zonas-criticas', methods=['GET'])
def gamlp_zonas_criticas():
    zonas = {}
    for inc in incidencias:
        macro = inc.get('macrodistrito', 'Desconocido')
        if macro not in zonas:
            zonas[macro] = {'macrodistrito': macro, 'total': 0, 'criticos': 0, 'atendidos': 0}
        zonas[macro]['total'] += 1
        if inc['prioridad'] == 'alta':
            zonas[macro]['criticos'] += 1
        if inc['estado'] == 'Atendido':
            zonas[macro]['atendidos'] += 1

    lista = sorted(zonas.values(), key=lambda z: z['criticos'], reverse=True)
    return jsonify({'zonas_criticas': lista})


@app.route('/api/gamlp/reportes', methods=['GET'])
@app.route('/gamlp/reportes', methods=['GET'])
def gamlp_reportes():
    return jsonify({'reportes': incidencias, 'total': len(incidencias)})


@app.route('/api/gamlp/priorizar/<int:inc_id>', methods=['PUT'])
@app.route('/gamlp/priorizar/<int:inc_id>', methods=['PUT'])
def gamlp_priorizar(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    inc['prioridad'] = 'alta'
    inc['estado'] = 'Priorizado'
    return jsonify({'message': 'Incidencia priorizada', 'incidencia': inc})


# =============================================================================
# INCIDENCIAS (endpoints estándar)
# =============================================================================

@app.route('/api/incidents', methods=['GET'])
def get_incidents():
    status = request.args.get('status', 'all')
    result = [incidencia_to_dict(i) for i in incidencias]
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
        'macrodistrito': data.get('macrodistrito', 'Centro')
    }
    incidencias.append(nueva)
    return jsonify(incidencia_to_dict(nueva)), 201


@app.route('/api/incidents/<int:inc_id>', methods=['GET'])
def get_incident(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Not found'}), 404
    return jsonify(incidencia_to_dict(inc))


@app.route('/api/incidents/<int:inc_id>', methods=['PUT'])
def update_incident(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Not found'}), 404
    data = request.json or {}
    field_map = {'estado': 'estado', 'prioridad': 'prioridad', 'asignado_a': 'asignado_a', 'descripcion': 'descripcion'}
    for api_key, internal_key in field_map.items():
        if api_key in data:
            inc[internal_key] = data[api_key]
    return jsonify(incidencia_to_dict(inc))


# =============================================================================
# LA PAZ LIMPIA - Módulo operativo
# =============================================================================

@app.route('/api/lapazlimpia/incidencias', methods=['GET'])
@app.route('/lapazlimpia/incidencias', methods=['GET'])
def lpl_get_incidencias():
    return jsonify({'incidencias': incidencias})


@app.route('/api/lapazlimpia/actualizar/<int:inc_id>', methods=['PUT'])
@app.route('/lapazlimpia/actualizar/<int:inc_id>', methods=['PUT'])
def lpl_actualizar_incidencia(inc_id):
    inc = next((i for i in incidencias if i['id'] == inc_id), None)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    data = request.json or {}
    if 'estado' in data:
        inc['estado'] = data['estado']
    if 'asignado_a' in data:
        inc['asignado_a'] = data['asignado_a']
    if 'observaciones' in data:
        inc['descripcion'] = data['observaciones']
    return jsonify({'message': f"Incidencia actualizada", 'incidencia': inc})


@app.route('/api/lapazlimpia/registrar-atencion', methods=['POST'])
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
        return jsonify({'error': 'reporte_id inválido'}), 400

    inc = next((i for i in incidencias if i['id'] == reporte_id), None)
    if not inc:
        return jsonify({'error': 'Reporte no encontrado'}), 404

    inc['estado'] = 'Atendido'
    if observaciones:
        inc['descripcion'] = observaciones
    return jsonify({'message': 'Atención registrada correctamente', 'incidencia': inc})


@app.route('/api/lapazlimpia/reportar-incidente', methods=['POST'])
@app.route('/lapazlimpia/reportar-incidente', methods=['POST'])
def lpl_reportar_incidente():
    """
    Simula la IA de logística en tiempo real. Un conductor reporta un bloqueo o accidente.
    El backend calcula inmediatamente una ruta de desvío y la devuelve al frontend.
    """
    data = request.json or {}
    id_ruta = data.get('id_ruta')
    lat_actual = data.get('lat')
    lng_actual = data.get('lng')

    if not id_ruta or lat_actual is None:
        return jsonify({'error': 'Datos insuficientes'}), 400

    # Simulación de IA recalculando ruta
    print(f"[IA Logística] Accidente reportado en ({lat_actual}, {lng_actual}) para ruta {id_ruta}.")
    print("[IA Logística] Recalculando ruta evitando nodo bloqueado...")

    # Generamos un pequeño desvío (2-3 puntos extra)
    desvio = [
        [lat_actual + 0.002, lng_actual + 0.002],
        [lat_actual + 0.001, lng_actual + 0.004]
    ]

    # En una DB real, buscaríamos la ruta actual y actualizaríamos el GeoJSON
    # Aquí devolveremos el desvío para que el frontend lo integre
    return jsonify({
        'message': 'Ruta recalculada exitosamente (Desvío IA)',
        'nueva_ruta_fragmento': desvio,
        'distancia_adicional_km': 0.4
    }), 200


# =============================================================================
# ESTADÍSTICAS CONSOLIDADAS
# =============================================================================

@app.route('/api/stats', methods=['GET'])
def get_stats():
    total = len(incidencias)
    return jsonify({
        'total': total,
        'reported': len([i for i in incidencias if i['estado'] == 'Reportado']),
        'review': len([i for i in incidencias if i['estado'] == 'En revision']),
        'prioritized': len([i for i in incidencias if i['estado'] == 'Priorizado']),
        'attended': len([i for i in incidencias if i['estado'] == 'Atendido']),
        'avgTime': 24,
        'criticalCount': len([i for i in incidencias if i['prioridad'] == 'alta']),
        'attendanceRate': round((len([i for i in incidencias if i['estado'] == 'Atendido']) / total * 100) if total > 0 else 0, 1)
    })


@app.route('/api/analytics/prediction', methods=['GET'])
def analytics_prediction():
    """Análisis predictivo simple basado en datos actuales."""
    total = len(incidencias)
    por_tipo = {}
    por_macro = {}
    for inc in incidencias:
        t = inc.get('tipo', 'otro')
        por_tipo[t] = por_tipo.get(t, 0) + 1
        m = inc.get('macrodistrito', 'Centro')
        por_macro[m] = por_macro.get(m, 0) + 1

    tipo_mas_frecuente = max(por_tipo, key=por_tipo.get) if por_tipo else 'residuos'
    zona_mas_critica = max(por_macro, key=por_macro.get) if por_macro else 'Centro'

    return jsonify({
        'prediccion': {
            'incidencias_esperadas_semana': total + 3,
            'zona_mayor_riesgo': zona_mas_critica,
            'tipo_mas_frecuente': tipo_mas_frecuente,
            'recomendacion': f"Reforzar recolección en {zona_mas_critica}",
            'iedc_score': 72.4,
            'fdef_index': 0.68,
        },
        'distribucion_tipos': [{'tipo': k, 'cantidad': v} for k, v in por_tipo.items()],
        'distribucion_zonas': [{'zona': k, 'cantidad': v} for k, v in por_macro.items()],
    })


# =============================================================================
# MAIN
# =============================================================================

if __name__ == '__main__':
    print("=" * 60)
    print("  RutAyni - Backend Unificado v2.0")
    print("  http://localhost:5000")
    print("=" * 60)
    print("  Módulos: Auth | Ciudadano | GAMLP | Operativo | Rutas")
    print("  DB:", "Azure SQL" if db.is_db_available() else "Mock Data (Azure SQL no disponible)")
    print("=" * 60)
    print("  Generando volumen de datos para simulación IA (50 contenedores)...")
    nuevos = db_seeder.generate_mock_containers(50)
    MOCK_CONTENEDORES.extend(nuevos)
    print(f"  {len(nuevos)} contenedores generados.")
    print("  Generando volumen de rutas para La Paz Limpia (20 rutas)...")
    nuevas_rutas = db_seeder.generate_mock_routes(20)
    MOCK_RUTAS.extend(nuevas_rutas)
    print(f"  {len(nuevas_rutas)} rutas generadas.")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5000)
