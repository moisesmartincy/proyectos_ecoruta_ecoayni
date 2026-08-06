# EcoCréditos LP — Sistema Integrado de Gestión de Residuos Urbanos

Sistema completo de optimización de rutas de basura para La Paz, Bolivia.
Integra 3 módulos en una sola aplicación: ciudadano, GAMLP (admin), y La Paz Limpia (operativo).

---

## Estructura del Proyecto

```
cod/
├── backend/                    ← Backend Flask unificado (Puerto 5000)
│   ├── app.py                  ← Todos los endpoints (auth, rutas, ciudadano, gamlp, lapazlimpia)
│   ├── db.py                   ← Conexión Azure SQL (con fallback a datos mock)
│   ├── .env                    ← Variables de entorno Azure SQL
│   └── requirements.txt        ← Dependencias Python
└── frontend/                   ← React + Vite (Puerto 5173)
    ├── src/
    │   ├── App.js              ← App principal con login y routing por rol
    │   ├── App.css             ← Estilos globales
    │   ├── main.jsx            ← Punto de entrada React
    │   └── components/
    │       ├── LoginForm.jsx        ← Login por rol
    │       ├── Navigation.jsx       ← Navegación por tabs
    │       ├── CiudadanoModule.jsx  ← Módulo ciudadano (EcoCréditos, mapa, reportes, tienda)
    │       ├── GamlpModule.jsx      ← Módulo GAMLP (dashboard, reportes, zonas críticas)
    │       ├── LaPazLimpiaModule.jsx← Módulo operativo (incidencias, atención, mapa rutas)
    │       └── GamlpRouteMap.jsx    ← Componente mapa de rutas con polylines
    └── package.json
```

---

## Instalación Paso a Paso

### Requisitos Previos

- **Python 3.10+** (ejecutable como `py`)
- **Node.js 18+** y **npm**
- (Opcional) **ODBC Driver 18 for SQL Server** para conectar a Azure SQL real

### Paso 1: Instalar dependencias del Backend

Abre una terminal PowerShell y ejecuta:

```powershell
cd C:\Users\moise\Desktop\hackaton\cod\backend
py -m pip install flask flask-cors pyodbc python-dotenv werkzeug
```

### Paso 2: Arrancar el Backend

```powershell
cd C:\Users\moise\Desktop\hackaton\cod\backend
py app.py
```

Deberías ver:
```
============================================================
 EcoCréditos LP - Backend Unificado
 http://localhost:5000
============================================================
 * Running on http://127.0.0.1:5000
```

> Verifica que funciona: http://localhost:5000/api/health
> Debería responder: `{"status": "ok", "db_connected": false}`

### Paso 3: Instalar dependencias del Frontend

Abre **otra terminal** (deja el backend corriendo):

```powershell
cd C:\Users\moise\Desktop\hackaton\cod\frontend
npm install
```

### Paso 4: Arrancar el Frontend

```powershell
cd C:\Users\moise\Desktop\hackaton\cod\frontend
npm run dev
```

Deberías ver:
```
  VITE v5.x  ready in xxx ms
  ➜  Local: http://localhost:5173/
```

### Paso 5: Abrir la aplicación

Abre http://localhost:5173 en tu navegador.

---

## Usuarios y Roles

La app tiene 3 roles. Usa los botones de **Acceso Rápido** en la pantalla de login:

| Rol | Módulos disponibles | Descripción |
|-----|---------------------|-------------|
| **Ciudadano** | Mapa, Tienda, Historial | Ver rutas, reportar problemas, ganar y canjear EcoCréditos |
| **GAMLP** | Dashboard, Reportes, Rutas | Gestión administrativa, zonas críticas, mapa de rutas |
| **La Paz Limpia** | Mapa Rutas, Incidencias, Registrar Atención | Módulo operativo de campo |

---

## Endpoints Disponibles

### Autenticación
- `POST /auth/login` — Login por rol

### Ciudadano
- `GET /api/citizen/profile` — Perfil y EcoCréditos
- `GET /api/map/elements` — Contenedores, reportes, puntos de reciclaje
- `POST /api/report/create` — Crear reporte de basural
- `POST /api/report/container-status` — Reportar contenedor (gana 50 EcoCréditos)
- `GET /api/store/items` — Items de la tienda
- `POST /api/store/redeem` — Canjear recompensa
- `POST /api/reciclar` — Entregar residuos (gana créditos)

### Rutas y Mapa
- `GET /api/rutas` — Rutas de recolección (Azure SQL o mock)
- `GET /api/contenedores` — Contenedores
- `GET /api/reportes` — Reportes/incidencias

### GAMLP (Admin)
- `GET /gamlp/dashboard` — Indicadores del sistema
- `GET /gamlp/zonas-criticas` — Zonas por macrodistrito
- `GET /gamlp/reportes` — Todos los reportes
- `PUT /gamlp/priorizar/<id>` — Priorizar incidencia

### La Paz Limpia (Operativo)
- `GET /lapazlimpia/incidencias` — Lista de incidencias
- `PUT /lapazlimpia/actualizar/<id>` — Actualizar estado
- `POST /lapazlimpia/registrar-atencion` — Registrar atención

---

## Notas sobre Azure SQL

- La BD Azure SQL (`ecorutaserv.database.windows.net`) se conecta automáticamente si tienes **ODBC Driver 18** instalado y hay acceso a internet.
- Si no está disponible, el sistema **funciona con datos de ejemplo** (mock data) para todas las funciones.
- Los EcoCréditos, canjes, reportes de incidencias y atenciones se guardan **en memoria** (se reinician al reiniciar el servidor).

---

## Problemas Comunes

### "py no reconocido"
Instala Python desde https://www.python.org/downloads/ y marca "Add to PATH".

### El mapa no carga
Asegúrate de que leaflet está instalado: `npm install leaflet react-leaflet`

### Error de CORS
Verifica que el backend esté corriendo en el puerto 5000 antes de abrir el frontend.

### "Module not found"
Ejecuta `npm install` en la carpeta `cod/frontend`.
