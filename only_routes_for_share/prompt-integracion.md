# Prompt: Integración del Componente RouteMap

## Contexto del Sistema

Este sistema consta de dos partes:

### 1. Backend (Flask + Azure SQL)

**Ubicación:** `gamlp-control-limpieza-backend/`

**Archivos:**
- `app.py` → Endpoints Flask (solo `/api/health` y `/api/rutas`)
- `repository.py` → Consultas SQL contra Azure SQL Server via pyodbc
- `service.py` → Lógica de negocio (solo `get_all_routes()`)
- `.env` → Variables de entorno para conexión a BD

**Endpoint principal:**
```
GET /api/rutas
```

**Response:**
```json
{
  "rutas": [
    {
      "id_ruta": 1,
      "nombre": "Centro Histórico",
      "descripcion": "Recolección del centro",
      "origen_lat": -16.4952,
      "origen_lng": -68.1351,
      "destino_lat": -16.5001,
      "destino_lng": -68.1275,
      "puntos_intermedios": "{\"type\": \"LineString\", \"coordinates\": [[-68.134, -16.496], [-68.132, -16.498]]}",
      "dias_semana": "Lun,Mar,Mie,Jue,Vie",
      "hora_inicio": "06:00:00",
      "hora_fin": "14:00:00",
      "estado_ruta": "activa",
      "num_contenedores": 5,
      "distancia_km": 1.23
    }
  ]
}
```

### 2. Frontend (Componente React)

**Ubicación:** `gamlp-route-map/`

**Tecnologías:**
- React 19 + TypeScript
- Vite (build como library: ES modules + UMD)
- Leaflet + React-Leaflet (mapa)
- TanStack React Query (fetch de datos)
- Tailwind CSS v4 (estilos, incluidos en el build)

**Componentes:**
- `RouteMap` → Componente principal (export default)
- `MapView` → Mapa Leaflet con polylines y markers
- `RouteList` → Lista vertical de rutas debajo del mapa

**Formato de coordenadas:**
- La BD almacena `puntos_intermedios` como GeoJSON LineString
- GeoJSON usa `[lng, lat]` (longitud, latitud)
- El componente invierte automáticamente a `[lat, lng]` para Leaflet
- Formato: `{"type": "LineString", "coordinates": [[lng, lat], ...]}`

### 3. Tablas de la BD involucradas

```sql
-- Tabla principal de rutas
CREATE TABLE RutaRecoleccion (
    id_ruta INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(MAX) NULL,
    origen_lat DECIMAL(10,8) NOT NULL,
    origen_lng DECIMAL(11,8) NOT NULL,
    destino_lat DECIMAL(10,8) NOT NULL,
    destino_lng DECIMAL(11,8) NOT NULL,
    puntos_intermedios NVARCHAR(MAX) NULL,  -- GeoJSON LineString
    dias_semana NVARCHAR(50) NULL,
    hora_inicio TIME NULL,
    hora_fin TIME NULL,
    estado_ruta NVARCHAR(10) NOT NULL DEFAULT 'activa'
);

-- Relación ruta-contenedor (PK compuesta)
CREATE TABLE RutaContenedor (
    id_ruta INT NOT NULL,
    id_contenedor INT NOT NULL,
    PRIMARY KEY (id_ruta, id_contenedor)
);

-- Contenedores (solo referencia)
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

---

## Cómo Integrar el Componente en Otra App

### Requisitos previos de la app padre

1. **React 18 o 19** instalado
2. **QueryClientProvider** de React Query en el árbol de componentes
3. **npm** o **yarn** para instalar el paquete

### Paso 1: Instalar el componente

```bash
# Copiar la carpeta gamlp-route-map/ al proyecto padre
# Luego instalar dependencias
cd gamlp-route-map
npm install
npm run build  # Genera dist/ con .js, .css, .d.ts
```

### Paso 2: Importar en la app padre

```tsx
// En el archivo donde quieras usar el componente
import { RouteMap } from 'gamlp-route-map';
import 'gamlp-route-map/dist/index.css';
```

### Paso 3: Asegurar QueryClientProvider

```tsx
// La app padre DEBE tener QueryClientProvider envolviendo el componente
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouteMap apiUrl="https://tu-api-flask.com" />
    </QueryClientProvider>
  );
}
```

### Paso 4: Configurar CORS en el backend

En el `.env` del backend:
```
FRONTEND_URL=http://localhost:5173  # Tu app de desarrollo
```

### Paso 5: Ejemplo completo de integración

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouteMap } from 'gamlp-route-map';
import 'gamlp-route-map/dist/index.css';

const queryClient = new QueryClient();

function MapaDeRutas() {
  return (
    <RouteMap
      apiUrl="http://localhost:5000"
      center={[-16.5, -68.117]}  // La Paz, Bolivia
      zoom={13}
      filtroEstado="activa"
      onRouteSelect={(ruta) => {
        console.log('Ruta seleccionada:', ruta.nombre);
        // Aquí puedes abrir un modal, navegar, etc.
      }}
    />
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MapaDeRutas />
    </QueryClientProvider>
  );
}
```

---

## Props del Componente RouteMap

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `apiUrl` | `string` | (requerido) | URL base de la API Flask |
| `center` | `[number, number]` | `[-16.5, -68.117]` | Centro del mapa [lat, lng] |
| `zoom` | `number` | `13` | Zoom inicial del mapa |
| `filtroEstado` | `'activa' \| 'inactiva' \| 'todas'` | `'todas'` | Filtrar rutas por estado |
| `onRouteSelect` | `(ruta: RutaRecoleccion) => void` | - | Callback al seleccionar una ruta |
| `className` | `string` | `''` | Clases CSS adicionales |

---

## Estructura de Datos: RutaRecoleccion

```typescript
interface RutaRecoleccion {
  id_ruta: number;
  nombre: string;
  descripcion: string | null;
  origen_lat: number;      // Latitud del origen
  origen_lng: number;      // Longitud del origen
  destino_lat: number;     // Latitud del destino
  destino_lng: number;     // Longitud del destino
  puntos_intermedios: string | null;  // GeoJSON LineString
  dias_semana: string | null;         // "Lun,Mar,Mie,Jue,Vie"
  hora_inicio: string | null;         // "HH:MM:SS"
  hora_fin: string | null;            // "HH:MM:SS"
  estado_ruta: 'activa' | 'inactiva';
  num_contenedores: number;           // COUNT de RutaContenedor
  distancia_km: number;               // Calculada euclidianamente
}
```

---

## Formato GeoJSON para puntos_intermedios

El campo `puntos_intermedios` en la BD debe almacenar un GeoJSON LineString válido:

```json
{
  "type": "LineString",
  "coordinates": [
    [-68.134, -16.496],
    [-68.132, -16.498],
    [-68.130, -16.500]
  ]
}
```

**IMPORTANTE:** GeoJSON usa `[longitud, latitud]`, NO `[latitud, longitud]`.

### Ejemplo de INSERT en SQL Server:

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

---

## Arquitectura del Componente

```
gamlp-route-map/src/
├── index.ts              # Punto de entrada, exports
├── index.css             # Tailwind + Leaflet CSS + estilos popup
├── types.ts              # Interfaces TypeScript
├── preview.tsx           # Preview para desarrollo (npm run dev)
├── hooks/
│   └── useRoutes.ts      # Hook React Query → GET /api/rutas
├── data/
│   └── referenceData.ts  # Macrodistritos estáticos
└── components/
    ├── RouteMap.tsx       # Componente principal (compone MapView + RouteList)
    ├── MapView.tsx        # Mapa Leaflet con polylines, markers, popups
    └── RouteList.tsx      # Lista vertical de rutas con info detallada
```

### Flujo de datos

```
BD SQL Server
    ↓ (query con JOIN RutaRecoleccion + RutaContenedor)
Backend Flask (/api/rutas)
    ↓ (JSON response)
Hook useRoutes() (React Query, cache 30s, refetch 60s)
    ↓ (rutas: RutaRecoleccion[])
RouteMap (componente principal)
    ├── MapView (polylines + markers + popups)
    └── RouteList (lista vertical scrollable)
```

---

## Comandos Útiles

```bash
# Backend
cd gamlp-control-limpieza-backend
pip install -r requirements.txt
python app.py  # Servidor en :5000

# Frontend (desarrollo)
cd gamlp-route-map
npm install
npm run dev    # Vite en :5173

# Frontend (build)
npm run build  # Genera dist/

# Frontend (lint)
npm run lint   # TypeScript check
```
