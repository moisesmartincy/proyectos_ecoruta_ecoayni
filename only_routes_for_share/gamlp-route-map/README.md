# GAMLP Route Map

Componente React que muestra un mapa con las rutas de recolección de basura de La Paz, junto con una lista debajo.

## Qué hace

- Muestra un mapa interactivo con las rutas de recolección dibujadas como líneas
- Cada ruta tiene un punto de inicio (verde) y fin (rojo)
- Al hacer click en una ruta (línea o marcador), se muestra información detallada
- Debajo del mapa hay una lista con todas las rutas y sus datos
- Se puede filtrar por rutas activas o inactivas

## Requisitos

- Node.js 18 o superior
- npm
- Una API backend corriendo (ver sección Backend)

## Cómo correr

### 1. Instalar dependencias

```bash
cd gamlp-route-map
npm install
```

### 2. Desarrollo (con backend corriendo)

```bash
npm run dev
```

Esto abre el componente en `http://localhost:5173` conectado a `http://localhost:5000`.

### 3. Build para producción

```bash
npm run build
```

Genera la carpeta `dist/` con los archivos listos para usar.

## Cómo integrar en tu app

### Instalar el paquete

```bash
# Copiar gamlp-route-map/ a tu proyecto, luego:
cd gamlp-route-map
npm install
npm run build
```

### Importar en tu código

```tsx
import { RouteMap } from 'gamlp-route-map';
import 'gamlp-route-map/dist/index.css';
```

### Asegurar QueryClientProvider

Tu app necesita tener `QueryClientProvider` de React Query:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouteMap apiUrl="https://tu-api.com" />
    </QueryClientProvider>
  );
}
```

### Props disponibles

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `apiUrl` | `string` | (requerido) | URL del backend Flask |
| `center` | `[lat, lng]` | `[-16.5, -68.117]` | Centro del mapa |
| `zoom` | `number` | `13` | Nivel de zoom |
| `filtroEstado` | `'activa' \| 'inactiva' \| 'todas'` | `'todas'` | Filtrar rutas |
| `onRouteSelect` | `(ruta) => void` | - | Callback al seleccionar |
| `className` | `string` | `''` | Clases CSS extra |

### Ejemplo completo

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouteMap } from 'gamlp-route-map';
import 'gamlp-route-map/dist/index.css';

const queryClient = new QueryClient();

function MiPagina() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouteMap
        apiUrl="http://localhost:5000"
        center={[-16.5, -68.117]}
        zoom={13}
        filtroEstado="activa"
        onRouteSelect={(ruta) => {
          console.log('Seleccionaste:', ruta.nombre);
        }}
      />
    </QueryClientProvider>
  );
}
```

## Backend

### Qué es

Un servidor Flask mínimo que conecta a Azure SQL Server y sirve los datos de las rutas.

### Cómo correr

```bash
cd gamlp-control-limpieza-backend

# Instalar dependencias
pip install -r requirements.txt

# Configurar base de datos (copiar .env y llenar credenciales)
cp .env.example .env  # Editar con tus credenciales

# Ejecutar
python app.py
```

El servidor corre en `http://localhost:5000`.

### Variables de entorno (.env)

```
AZURE_SQL_SERVER=tu-servidor.database.windows.net
AZURE_SQL_DATABASE=tu-base
AZURE_SQL_USER=tu-usuario
AZURE_SQL_PASSWORD=tu-password
FRONTEND_URL=http://localhost:5173
```

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Verifica que el servidor funcione |
| GET | `/api/rutas` | Lista todas las rutas de recolección |

## Base de datos

### Tablas necesarias

Solo necesitas 3 tablas:

**RutaRecoleccion** - Datos de cada ruta:
```sql
CREATE TABLE RutaRecoleccion (
    id_ruta INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(MAX) NULL,
    origen_lat DECIMAL(10,8) NOT NULL,
    origen_lng DECIMAL(11,8) NOT NULL,
    destino_lat DECIMAL(10,8) NOT NULL,
    destino_lng DECIMAL(11,8) NOT NULL,
    puntos_intermedios NVARCHAR(MAX) NULL,
    dias_semana NVARCHAR(50) NULL,
    hora_inicio TIME NULL,
    hora_fin TIME NULL,
    estado_ruta NVARCHAR(10) NOT NULL DEFAULT 'activa'
);
```

**RutaContenedor** - Qué contenedores tiene cada ruta:
```sql
CREATE TABLE RutaContenedor (
    id_ruta INT NOT NULL,
    id_contenedor INT NOT NULL,
    PRIMARY KEY (id_ruta, id_contenedor)
);
```

**ContenedorBasura** - Datos de cada contenedor:
```sql
CREATE TABLE ContenedorBasura (
    id_contenedor INT IDENTITY(1,1) PRIMARY KEY,
    codigo_qr NVARCHAR(100) NULL,
    ubicacion_lat DECIMAL(10,8) NULL,
    ubicacion_lng DECIMAL(11,8) NULL,
    capacidad NVARCHAR(20) NULL,
    estado NVARCHAR(30) NULL,
    id_macrodistrito INT NULL
);
```

### Formato de coordenadas

El campo `puntos_intermedios` usa **GeoJSON**:

```json
{"type": "LineString", "coordinates": [[-68.134, -16.496], [-68.132, -16.498]]}
```

**Ojo:** GeoJSON usa `[longitud, latitud]`, al revés que Leaflet.

### Ejemplo de datos

```sql
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Centro Histórico',
    'Recolección del centro de La Paz',
    -16.49520000, -68.13510000,
    -16.50010000, -68.12750000,
    '{"type": "LineString", "coordinates": [[-68.1340, -16.4965], [-68.1325, -16.4978], [-68.1310, -16.4985]]}',
    'Lun,Mar,Mie,Jue,Vie',
    '06:00', '14:00',
    'activa'
);
```

## Estructura de archivos

```
gamlp-route-map/              # Componente React
├── src/
│   ├── components/
│   │   ├── RouteMap.tsx      # Componente principal
│   │   ├── MapView.tsx       # Mapa Leaflet
│   │   └── RouteList.tsx     # Lista de rutas
│   ├── hooks/useRoutes.ts    # Fetch de datos
│   ├── types.ts              # Tipos TypeScript
│   └── index.ts              # Punto de entrada
├── package.json
└── vite.config.ts

gamlp-control-limpieza-backend/  # API Flask
├── app.py                    # Endpoints
├── repository.py             # Queries SQL
├── service.py                # Lógica de negocio
├── requirements.txt          # Dependencias Python
└── .env                      # Credenciales BD
```

## Stack tecnológico

- **Frontend:** React 19, TypeScript, Vite, Leaflet, React-Leaflet, TanStack React Query, Tailwind CSS v4
- **Backend:** Python, Flask, Flask-CORS, pyodbc
- **BD:** Azure SQL Server (SQL Server compatible)
