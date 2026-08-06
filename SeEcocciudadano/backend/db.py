import pyodbc
from decimal import Decimal
import datetime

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

def serialize_row(row, columns):
    if row is None:
        return None
    d = {}
    for col, val in zip(columns, row):
        if isinstance(val, Decimal):
            d[col] = float(val)
        elif isinstance(val, (datetime.datetime, datetime.date)):
            d[col] = val.isoformat()
        else:
            d[col] = val
    return d

def execute_query(query, params=(), fetchone=False, fetchall=False, commit=False):
    conn = get_db_connection()
    cursor = conn.cursor()
    result = None
    try:
        cursor.execute(query, params)
        if commit:
            conn.commit()
            
        if fetchone or fetchall:
            columns = [column[0] for column in cursor.description]
            if fetchone:
                row = cursor.fetchone()
                result = serialize_row(row, columns)
            elif fetchall:
                rows = cursor.fetchall()
                result = [serialize_row(row, columns) for row in rows]
    except Exception as e:
        conn.rollback()
        print(f"Database error in execute_query ({query}): {e}")
        raise e
    finally:
        cursor.close()
        conn.close()
    return result
