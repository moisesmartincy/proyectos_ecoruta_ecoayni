import os
import logging
import pyodbc

logger = logging.getLogger('gamlp.db')


class GamlpRepository:
    def __init__(self):
        self.server = os.getenv('AZURE_SQL_SERVER')
        self.database = os.getenv('AZURE_SQL_DATABASE')
        self.username = os.getenv('AZURE_SQL_USER')
        self.password = os.getenv('AZURE_SQL_PASSWORD')
        self.driver = '{ODBC Driver 18 for SQL Server}'
        self._test_connection()

    def _get_connection(self):
        connection_string = (
            f'DRIVER={self.driver};'
            f'SERVER=tcp:{self.server},1433;'
            f'DATABASE={self.database};'
            f'UID={self.username};'
            f'PWD={self.password};'
            f'Encrypt=yes;'
            f'TrustServerCertificate=no;'
            f'Connection Timeout=30;'
        )
        return pyodbc.connect(connection_string)

    def _test_connection(self):
        logger.info('Probando conexion a Azure SQL Server...')
        logger.info(f'  Server:   {self.server}')
        logger.info(f'  Database: {self.database}')
        logger.info(f'  User:     {self.username}')
        try:
            conn = self._get_connection()
            conn.close()
            logger.info('Conexion a Azure SQL Server establecida correctamente.')
        except pyodbc.Error as e:
            logger.error(f'Fallo al conectar a Azure SQL Server: {e}')
        except Exception as e:
            logger.error(f'Error inesperado al conectar: {e}')

    def _query(self, sql, params=None):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params or ())
        columns = [desc[0] for desc in cursor.description]
        rows = [dict(zip(columns, row)) for row in cursor.fetchall()]
        conn.close()
        return rows

    def _query_dict(self, sql, key_col, val_col, params=None):
        rows = self._query(sql, params)
        return {row[key_col]: row[val_col] for row in rows}

    def get_reportes(self):
        return self._query(
            "SELECT id_reporte, id_usuario, fecha_hora_reporte, latitud, "
            "longitud, direccion_texto, id_tipo_problema, id_contenedor, "
            "id_macrodistrito, foto_url, id_estado, comentarios_adicionales, "
            "fecha_actualizacion_estado, prioridad "
            "FROM Reporte ORDER BY id_reporte DESC"
        )

    def get_contenedores(self):
        return self._query(
            "SELECT id_contenedor, codigo_qr, ubicacion_lat, ubicacion_lng, "
            "capacidad, estado, id_macrodistrito "
            "FROM ContenedorBasura"
        )

    def get_vehiculos(self):
        return self._query(
            "SELECT v.id_vehiculo, v.placa, v.marca, v.modelo, "
            "v.tipo_vehiculo, v.capacidad_volumen, v.capacidad_peso, "
            "v.estado_vehiculo, v.nivel_combustible, v.kilometraje_actual, "
            "v.consumo_promedio, v.ultimo_mantenimiento, "
            "ISNULL(SUM(atr.tiempo_empleado_minutos), 0) / 60.0 "
            "AS horas_operacion "
            "FROM VehiculoRecoleccion v "
            "LEFT JOIN AsignacionRuta ar ON v.id_vehiculo = ar.id_vehiculo "
            "LEFT JOIN AtencionReporte atr ON ar.id_asignacion_ruta = atr.id_asignacion_ruta "
            "GROUP BY v.id_vehiculo, v.placa, v.marca, v.modelo, "
            "v.tipo_vehiculo, v.capacidad_volumen, v.capacidad_peso, "
            "v.estado_vehiculo, v.nivel_combustible, v.kilometraje_actual, "
            "v.consumo_promedio, v.ultimo_mantenimiento"
        )

    def get_puntos_prioritarios(self):
        return self._query(
            "SELECT id_punto_prioritario, id_reporte, fecha_priorizacion, "
            "id_usuario_priorizo, nivel_prioridad, observaciones, "
            "asignado_a_ruta "
            "FROM PuntoPrioritario"
        )

    def get_vaciado_frecuencia(self):
        try:
            return self._query_dict(
                "SELECT rc.id_contenedor, COUNT(DISTINCT ar.fecha_asignacion) "
                "AS frecuencia "
                "FROM RutaContenedor rc "
                "JOIN AsignacionRuta ar ON rc.id_ruta = ar.id_ruta "
                "GROUP BY rc.id_contenedor",
                'id_contenedor', 'frecuencia'
            )
        except Exception:
            return {}

    def get_saturacion_report_count(self):
        return self._query_dict(
            "SELECT id_contenedor, COUNT(*) AS count "
            "FROM Reporte "
            "WHERE id_tipo_problema = 2 AND id_contenedor IS NOT NULL "
            "GROUP BY id_contenedor",
            'id_contenedor', 'count'
        )
