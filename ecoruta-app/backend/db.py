import os
import pyodbc
from decimal import Decimal
import datetime

# Credenciales desde variables de entorno
AZURE_SQL_SERVER   = os.getenv('AZURE_SQL_SERVER',   'ecorutaserv.database.windows.net')
AZURE_SQL_DATABASE = os.getenv('AZURE_SQL_DATABASE', 'BD_ecoruta')
AZURE_SQL_USER     = os.getenv('AZURE_SQL_USER',     'ecoruta')
AZURE_SQL_PASSWORD = os.getenv('AZURE_SQL_PASSWORD', 'ruta123eco.')

CONN_STRING = (
    "Driver={ODBC Driver 18 for SQL Server};"
    f"Server=tcp:{AZURE_SQL_SERVER},1433;"
    f"Database={AZURE_SQL_DATABASE};"
    f"Uid={AZURE_SQL_USER};"
    f"Pwd={AZURE_SQL_PASSWORD};"
    "Encrypt=yes;"
    "TrustServerCertificate=no;"
    "Connection Timeout=10;"
)

_db_available = None  # None = not tested yet


def is_db_available():
    """Verifica si la BD está disponible (se cachea al primer intento)."""
    global _db_available
    if _db_available is None:
        try:
            conn = pyodbc.connect(CONN_STRING, timeout=5)
            conn.close()
            _db_available = True
            print("[DB] Conexión a Azure SQL establecida correctamente.")
        except Exception as e:
            _db_available = False
            print(f"[DB] Azure SQL no disponible: {e}")
            print("[DB]    El sistema funcionará con datos de ejemplo (mock).")
    return _db_available


def get_db_connection():
    return pyodbc.connect(CONN_STRING, timeout=10)


def serialize_row(row, columns):
    if row is None:
        return None
    d = {}
    for col, val in zip(columns, row):
        if isinstance(val, Decimal):
            d[col] = float(val)
        elif isinstance(val, (datetime.datetime, datetime.date)):
            d[col] = val.isoformat()
        elif isinstance(val, datetime.time):
            d[col] = str(val)
        else:
            d[col] = val
    return d


def execute_query(query, params=(), fetchone=False, fetchall=False, commit=False):
    """
    Ejecuta una query contra Azure SQL.
    Retorna None si la BD no está disponible (el caller debe usar datos mock).
    """
    if not is_db_available():
        return None

    conn = get_db_connection()
    cursor = conn.cursor()
    result = None
    try:
        cursor.execute(query, params)
        if commit:
            conn.commit()

        if fetchone or fetchall:
            columns = [col[0] for col in cursor.description]
            if fetchone:
                row = cursor.fetchone()
                result = serialize_row(row, columns)
            elif fetchall:
                rows = cursor.fetchall()
                result = [serialize_row(r, columns) for r in rows]
    except Exception as e:
        conn.rollback()
        print(f"[DB] ❌ Error en query: {e}")
        raise e
    finally:
        cursor.close()
        conn.close()
    return result
