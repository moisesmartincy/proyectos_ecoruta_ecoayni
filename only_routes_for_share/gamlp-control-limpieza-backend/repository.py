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
        try:
            conn = self._get_connection()
            conn.close()
            logger.info('Conexion a Azure SQL Server establecida correctamente.')
        except pyodbc.Error as e:
            logger.error(f'Fallo al conectar a Azure SQL Server: {e}')

    def _query(self, sql, params=None):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params or ())
        columns = [desc[0] for desc in cursor.description]
        rows = [dict(zip(columns, row)) for row in cursor.fetchall()]
        conn.close()
        return rows

    def get_rutas(self):
        return self._query(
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
            "ORDER BY r.nombre"
        )
