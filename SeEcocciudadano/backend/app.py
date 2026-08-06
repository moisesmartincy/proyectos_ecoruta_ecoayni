import os
import uuid
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import db

app = Flask(__name__)
# Enable CORS for the React development server running on port 5173
CORS(app, resources={r"/api/*": {"origins": "*"}})

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

DEFAULT_USER_ID = 1  # Default citizen user is Juan Pérez

# Helper to get the user's current EcoCredits balance
def get_user_balance(user_id):
    query = """
        SELECT SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE -monto END) as balance
        FROM MovimientoEcoCredito
        WHERE id_usuario = ?
    """
    row = db.execute_query(query, (user_id,), fetchone=True)
    if row and row['balance'] is not None:
        return int(row['balance'])
    return 0

# Serve uploaded files static route
@app.route('/api/uploads/<filename>')
def serve_upload(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# 1. Profile and Credit History
@app.route('/api/citizen/profile', methods=['GET'])
def get_profile():
    try:
        user = db.execute_query("SELECT id_usuario, nombre_completo, correo, celular, rol FROM Usuario WHERE id_usuario = ?", (DEFAULT_USER_ID,), fetchone=True)
        if not user:
            return jsonify({"error": "Usuario no encontrado"}), 404
        
        balance = get_user_balance(DEFAULT_USER_ID)
        
        movements = db.execute_query("""
            SELECT id_movimiento, tipo, concepto, monto, fecha_hora, descripcion
            FROM MovimientoEcoCredito
            WHERE id_usuario = ?
            ORDER BY fecha_hora DESC
        """, (DEFAULT_USER_ID,), fetchall=True)
        
        return jsonify({
            "user": user,
            "balance": balance,
            "movements": movements or []
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 2. Get Map Elements
@app.route('/api/map/elements', methods=['GET'])
def get_map_elements():
    try:
        containers = db.execute_query("""
            SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, capacidad, estado, id_macrodistrito
            FROM ContenedorBasura
        """, fetchall=True)
        
        reports = db.execute_query("""
            SELECT r.id_reporte, r.latitud, r.longitud, r.direccion_texto, r.comentarios_adicionales, r.foto_url, r.fecha_hora_reporte, r.id_contenedor,
                   tp.nombre as tipo_problema, er.nombre as estado, r.prioridad
            FROM Reporte r
            JOIN TipoProblema tp ON r.id_tipo_problema = tp.id_tipo_problema
            JOIN EstadoReporte er ON r.id_estado = er.id_estado
        """, fetchall=True)
        
        points = db.execute_query("""
            SELECT id_punto, nombre, direccion, latitud, longitud, horario_atencion, telefono, tipo_punto, estado
            FROM PuntoReciclaje
            WHERE estado = 'activo'
        """, fetchall=True)
        
        return jsonify({
            "containers": containers or [],
            "reports": reports or [],
            "recycling_points": points or []
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 3. Create Report (Reportar Punto Crítico - DOES NOT award EcoCredits anymore, as requested)
@app.route('/api/report/create', methods=['POST'])
def create_report():
    try:
        data = request.json or {}
        id_tipo_problema = data.get('id_tipo_problema')
        latitud = data.get('latitud')
        longitud = data.get('longitud')
        direccion_texto = data.get('direccion_texto', '')
        comentarios_adicionales = data.get('comentarios_adicionales', '')
        foto_url = data.get('foto_url', None)
        id_contenedor = data.get('id_contenedor', None)
        
        if not id_tipo_problema or latitud is None or longitud is None:
            return jsonify({"error": "Faltan campos obligatorios (tipo problema, latitud, longitud)"}), 400

        # Insert Report
        insert_report_query = """
            INSERT INTO Reporte (id_usuario, latitud, longitud, direccion_texto, id_tipo_problema, id_contenedor, id_macrodistrito, foto_url, id_estado, comentarios_adicionales, prioridad)
            VALUES (?, ?, ?, ?, ?, ?, 1, ?, 1, ?, 'media')
        """
        db.execute_query(insert_report_query, (
            DEFAULT_USER_ID, latitud, longitud, direccion_texto, id_tipo_problema, id_contenedor, foto_url, comentarios_adicionales
        ), commit=True)
        
        # EcoCredits are not awarded for general clean reports anymore (0 pts)
        new_balance = get_user_balance(DEFAULT_USER_ID)
        
        return jsonify({
            "message": "Reporte de basural guardado exitosamente (0 EcoCréditos ganados)",
            "credits_earned": 0,
            "new_balance": new_balance
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 4. Report Container Status via QR Scan (This is the ONLY way to earn EcoCredits!)
@app.route('/api/report/container-status', methods=['POST'])
def report_container_status():
    try:
        data = request.json or {}
        id_contenedor = data.get('id_contenedor')
        nuevo_estado = data.get('estado') # 'Lleno', 'Medio', 'Activo'
        comentarios_adicionales = data.get('comentarios_adicionales', f'Reporte de estado: {nuevo_estado}')
        
        if not id_contenedor or not nuevo_estado:
            return jsonify({"error": "Faltan id_contenedor o estado"}), 400
            
        container = db.execute_query("SELECT codigo_qr, ubicacion_lat, ubicacion_lng, id_macrodistrito FROM ContenedorBasura WHERE id_contenedor = ?", (id_contenedor,), fetchone=True)
        if not container:
            return jsonify({"error": "Contenedor no encontrado"}), 404
            
        # Update container status in DB
        db.execute_query("UPDATE ContenedorBasura SET estado = ? WHERE id_contenedor = ?", (nuevo_estado, id_contenedor), commit=True)
        
        # Insert Report (id_tipo_problema = 1 is Contenedor Lleno)
        id_tipo_problema = 1
        prioridad = 'alta' if nuevo_estado == 'Lleno' else 'media'
        
        insert_report_query = """
            INSERT INTO Reporte (id_usuario, latitud, longitud, direccion_texto, id_tipo_problema, id_contenedor, id_macrodistrito, id_estado, comentarios_adicionales, prioridad)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
        """
        db.execute_query(insert_report_query, (
            DEFAULT_USER_ID,
            container['ubicacion_lat'],
            container['ubicacion_lng'],
            f"Contenedor {container['codigo_qr']}",
            id_tipo_problema,
            id_contenedor,
            container['id_macrodistrito'] or 1,
            comentarios_adicionales,
            prioridad
        ), commit=True)
        
        # Award 50 EcoCredits (Only container reports earn credits!)
        credits_awarded = 50
        desc_mov = f"Reportó estado '{nuevo_estado}' del contenedor: {container['codigo_qr']}"
        insert_credit_query = """
            INSERT INTO MovimientoEcoCredito (id_usuario, tipo, concepto, monto, descripcion)
            VALUES (?, 'ingreso', 'reporte_valido', ?, ?)
        """
        db.execute_query(insert_credit_query, (DEFAULT_USER_ID, credits_awarded, desc_mov), commit=True)
        
        new_balance = get_user_balance(DEFAULT_USER_ID)
        
        return jsonify({
            "message": f"Contenedor reportado como {nuevo_estado} exitosamente",
            "credits_earned": credits_awarded,
            "new_balance": new_balance,
            "container_id": id_contenedor,
            "container_state": nuevo_estado
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 5. Get Rewards Available for Exchange
@app.route('/api/store/items', methods=['GET'])
def get_store_items():
    try:
        categories = db.execute_query("SELECT id_categoria, nombre, descripcion FROM CategoriaCanje", fetchall=True)
        items = db.execute_query("""
            SELECT i.id_item, i.id_categoria, i.nombre, i.descripcion, i.costo_creditos, i.stock, i.imagen_url, i.activo, c.nombre as categoria_nombre
            FROM ItemCanje i
            JOIN CategoriaCanje c ON i.id_categoria = c.id_categoria
            WHERE i.activo = 1
        """, fetchall=True)
        
        return jsonify({
            "categories": categories or [],
            "items": items or []
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 6. Redeem Rewards (Canjear EcoCréditos)
@app.route('/api/store/redeem', methods=['POST'])
def redeem_reward():
    try:
        data = request.json or {}
        id_item = data.get('id_item')
        id_punto = data.get('id_punto')
        
        if not id_item or not id_punto:
            return jsonify({"error": "Faltan id_item o id_punto"}), 400
            
        # Get Item details
        item = db.execute_query("SELECT nombre, costo_creditos, stock, activo FROM ItemCanje WHERE id_item = ? AND activo = 1", (id_item,), fetchone=True)
        if not item:
            return jsonify({"error": "Item de canje no disponible"}), 404
            
        if item['stock'] <= 0:
            return jsonify({"error": "Stock agotado para este item"}), 400
            
        # Check current balance
        balance = get_user_balance(DEFAULT_USER_ID)
        if balance < item['costo_creditos']:
            return jsonify({"error": "EcoCréditos insuficientes"}), 400
            
        # Generate unique code
        validation_code = f"VAL-{uuid.uuid4().hex[:8].upper()}"
        
        # Deduct credits
        desc_mov = f"Canje de recompensa: {item['nombre']}"
        insert_credit_query = """
            INSERT INTO MovimientoEcoCredito (id_usuario, tipo, concepto, monto, descripcion)
            VALUES (?, 'egreso', 'canje', ?, ?)
        """
        db.execute_query(insert_credit_query, (DEFAULT_USER_ID, item['costo_creditos'], desc_mov), commit=True)
        
        # Decrement stock in ItemCanje
        db.execute_query("UPDATE ItemCanje SET stock = stock - 1 WHERE id_item = ?", (id_item,), commit=True)
        
        # Insert Canje
        insert_canje_query = """
            INSERT INTO Canje (id_usuario, id_item, id_punto, codigo_validacion, estado_canje)
            VALUES (?, ?, ?, ?, 'solicitado')
        """
        db.execute_query(insert_canje_query, (DEFAULT_USER_ID, id_item, id_punto, validation_code), commit=True)
        
        new_balance = get_user_balance(DEFAULT_USER_ID)
        
        return jsonify({
            "message": "Canje realizado con éxito",
            "validation_code": validation_code,
            "cost": item['costo_creditos'],
            "new_balance": new_balance
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 7. Get user's redeemed rewards (Canjes)
@app.route('/api/citizen/canjes', methods=['GET'])
def get_user_canjes():
    try:
        canjes = db.execute_query("""
            SELECT c.id_canje, c.fecha_solicitud, c.codigo_validacion, c.estado_canje,
                   i.nombre as item_nombre, i.costo_creditos, i.descripcion as item_desc,
                   p.nombre as punto_nombre
            FROM Canje c
            JOIN ItemCanje i ON c.id_item = i.id_item
            JOIN PuntoReciclaje p ON c.id_punto = p.id_punto
            WHERE c.id_usuario = ?
            ORDER BY c.fecha_solicitud DESC
        """, (DEFAULT_USER_ID,), fetchall=True)
        
        return jsonify(canjes or [])
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 8. Simulate delivering recycling materials (Entrega de Residuos - DOES NOT award EcoCredits, as requested)
@app.route('/api/reciclar', methods=['POST'])
def submit_recycling():
    try:
        data = request.json or {}
        id_punto = data.get('id_punto')
        materiales = data.get('materiales')
        peso_kg = data.get('peso_kg')
        
        if not id_punto or not materiales or peso_kg is None or float(peso_kg) <= 0:
            return jsonify({"error": "Faltan campos requeridos o peso inválido"}), 400
            
        peso_kg = float(peso_kg)
        # Otorga 100 EcoCréditos por cada kilogramo entregado
        credits_earned = int(peso_kg * 100)
        
        punto = db.execute_query("SELECT nombre FROM PuntoReciclaje WHERE id_punto = ?", (id_punto,), fetchone=True)
        punto_name = punto['nombre'] if punto else 'Punto de reciclaje'
        
        # Insert EntregaResiduos
        insert_entrega_query = """
            INSERT INTO EntregaResiduos (id_usuario, id_punto, materiales, peso_kg, eco_creditos_otorgados, verificado, id_verificador)
            VALUES (?, ?, ?, ?, ?, 1, 3)
        """
        db.execute_query(insert_entrega_query, (DEFAULT_USER_ID, id_punto, materiales, peso_kg, credits_earned), commit=True)
        
        # Insert MovimientoEcoCredito
        desc_mov = f"Entrega de {peso_kg} kg de {materiales} en: {punto_name}"
        insert_credit_query = """
            INSERT INTO MovimientoEcoCredito (id_usuario, tipo, concepto, monto, descripcion)
            VALUES (?, 'ingreso', 'entrega_residuos', ?, ?)
        """
        db.execute_query(insert_credit_query, (DEFAULT_USER_ID, credits_earned, desc_mov), commit=True)
        
        new_balance = get_user_balance(DEFAULT_USER_ID)
        
        return jsonify({
            "message": "Residuos entregados correctamente",
            "credits_earned": credits_earned,
            "new_balance": new_balance
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 9. Handle local Image Upload
@app.route('/api/upload', methods=['POST'])
def upload_image():
    try:
        if 'photo' not in request.files:
            return jsonify({"error": "Archivo no enviado"}), 400
            
        file = request.files['photo']
        if file.filename == '':
            return jsonify({"error": "Nombre de archivo vacío"}), 400
            
        if file:
            filename = secure_filename(file.filename)
            unique_name = f"{uuid.uuid4().hex}_{filename}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], unique_name))
            
            foto_url = f"/api/uploads/{unique_name}"
            return jsonify({
                "foto_url": foto_url,
                "message": "Imagen subida exitosamente"
            }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 10. Get problem types
@app.route('/api/tipos-problema', methods=['GET'])
def get_problem_types():
    try:
        problems = db.execute_query("SELECT id_tipo_problema, nombre, descripcion FROM TipoProblema", fetchall=True)
        return jsonify(problems or [])
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Iniciando servidor Flask de EcoRuta Paceña en http://localhost:5000")
    app.run(debug=True, port=5000)
