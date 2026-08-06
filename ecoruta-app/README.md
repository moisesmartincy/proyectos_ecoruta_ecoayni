# 🌱 RutAyni

**RutAyni** es un Sistema Inteligente y Unificado de Gestión de Residuos Urbanos. Su objetivo es incentivar a los ciudadanos a participar activamente en el mantenimiento ecológico de su ciudad mediante un sistema de recompensas, al mismo tiempo que provee herramientas operativas de primer nivel para los agentes municipales y recolectores.

## 🚀 Módulos Principales

El proyecto se divide en 3 módulos principales diseñados para diferentes roles de usuario, todos conviviendo en una única plataforma unificada:

1. **🧑‍🤝‍🧑 Módulo Ciudadano**
   - **Mapa Interactivo:** Visualización de contenedores y puntos de reciclaje en tiempo real.
   - **Reporte de Incidencias:** Posibilidad de reportar contenedores llenos, basura acumulada o escombros.
   - **Sistema de Recompensas:** Gana "EcoCréditos" al reportar y reciclar de manera correcta.
   - **Tienda de Canjes:** Utiliza tus créditos ganados para obtener beneficios (transporte, descuentos, plantas).

2. **🏢 Módulo GAMLP (Gestión Municipal)**
   - **Panel Analítico (Dashboard):** Métricas clave, tendencias y tiempos de respuesta.
   - **Gestión de Reportes:** Listado en tiempo real de alertas emitidas por la ciudadanía.
   - **Zonas Críticas:** Mapas de calor y predicciones de saturación usando algoritmos predictivos.

3. **🚛 Módulo Operativo (La Paz Limpia)**
   - **Rutas de Recolección:** Mapas con las rutas asignadas para cada turno.
   - **Atención de Incidencias:** Actualización del estado de recolección in-situ.

---

## 🛠️ Tecnologías Utilizadas

- **Frontend:**
  - [React 18](https://reactjs.org/) + [Vite](https://vitejs.dev/)
  - [TailwindCSS](https://tailwindcss.com/) (diseño base y utilidades)
  - CSS Nativo (Glassmorphism, animaciones UI Premium)
  - [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/) (Mapas interactivos)
  - [Lucide React](https://lucide.dev/) (Iconografía)
  
- **Backend:**
  - [Python 3.12](https://www.python.org/) + [Flask](https://flask.palletsprojects.com/)
  - pyodbc (Conexión a Azure SQL)
  - Fallback Automático a datos Mock (simulación robusta en caso de pérdida de conexión a BD).

---

## ⚙️ Instalación y Configuración Local

### Prerrequisitos
- Node.js (v18 o superior)
- Python (3.10 o superior)

### 1. Clonar el Repositorio
Abre tu terminal y ubícate en la carpeta del proyecto:
```bash
git clone <url-del-repo>
cd ecoruta-app
```

### 2. Configurar el Backend (Flask)
```bash
cd backend
python -m venv venv

# Activar el entorno virtual (Windows)
.\venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar servidor
python app.py
```
El servidor backend estará disponible en `http://localhost:5000`.

### 3. Configurar el Frontend (React/Vite)
Abre una nueva terminal en la raíz de `ecoruta-app`:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web estará disponible en `http://localhost:5173`.

---

## 💡 Notas Adicionales
- El sistema incluye credenciales de acceso automatizadas en la pantalla de *Login* para facilitar las pruebas durante hackathons y demostraciones.
- Para habilitar la Base de Datos real, debes configurar un archivo `.env` dentro de la carpeta `backend/` con las credenciales `AZURE_SQL_SERVER`, `AZURE_SQL_DATABASE`, `AZURE_SQL_USER`, y `AZURE_SQL_PASSWORD`.

Hecho con 💚 para un mundo más limpio.
