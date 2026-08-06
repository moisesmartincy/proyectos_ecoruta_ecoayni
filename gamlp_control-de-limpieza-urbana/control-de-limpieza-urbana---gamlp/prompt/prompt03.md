# Deploy en Azure - Guía de Separación Frontend/Backend

## Arquitectura Resultante

```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (React)                                           │
│  Azure Static Web Apps (gratis)                             │
│  - Vite build → archivos estáticos                          │
│  - fetch() a la URL del backend                             │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  BACKEND (Flask)                                            │
│  Azure App Service (Python 3.11) - ~$15-30/mes             │
│  - gunicorn como WSGI server                                │
│  - pyodbc + ODBC Driver 18                                  │
│  - CORS configurado para el dominio del frontend            │
└──────────────────────┬──────────────────────────────────────┘
                       │ pyodbc
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  Azure SQL Server                                           │
│  - 15 tablas (Reporte, ContenedorBasura, etc.)              │
└─────────────────────────────────────────────────────────────┘
```

---

## Paso 1: Crear Repositorio Backend

1. Crear un nuevo repositorio en GitHub: `gamlp-backend`
2. Copiar la carpeta `backend-repo/` al nuevo repo
3. El repo debe contener:
   ```
   gamlp-backend/
   ├── app.py
   ├── repository.py
   ├── service.py
   ├── requirements.txt
   ├── gunicorn.conf.py
   ├── startup.sh
   ├── .env.example
   └── .gitignore
   ```

4. Crear `.gitignore`:
   ```
   __pycache__/
   *.pyc
   .env
   .venv/
   venv/
   ```

---

## Paso 2: Deploy Backend en Azure App Service

### Opción A: Azure Portal (GUI)

1. Ir a [Azure Portal](https://portal.azure.com)
2. Crear recurso → "App Service"
3. Seleccionar:
   - Runtime stack: **Python 3.11**
   - Operating System: **Linux**
   - Plan: **Basic B1** (~$15/mes) o superior
4. En "Configuration" → "General settings":
   - Startup Command: `./startup.sh`
5. En "Configuration" → "Application settings", agregar:
   ```
   AZURE_SQL_SERVER = ecorutaserv.database.windows.net
   AZURE_SQL_DATABASE = BD_ecoruta
   AZURE_SQL_USER = ecoruta
   AZURE_SQL_PASSWORD = ruta123eco.
   FRONTEND_URL = https://tu-frontend.azurestaticapps.net
   ```
6. En "Deployment Center", conectar el repo de GitHub
7. Deploy automático al hacer push

### Opción B: Azure CLI

```bash
# Crear grupo de recursos
az group create --name gamlp-rg --location eastus

# Crear App Service Plan
az appservice plan create --name gamlp-backend-plan --resource-group gamlp-rg --sku B1 --is-linux

# Crear App Service
az webapp create --name gamlp-backend --resource-group gamlp-rg --plan gamlp-backend-plan --runtime "PYTHON:3.11"

# Configurar startup command
az webapp config set --name gamlp-backend --resource-group gamlp-rg --startup-file "startup.sh"

# Configurar variables de entorno
az webapp config appsettings set --name gamlp-backend --resource-group gamlp-rg --settings \
  AZURE_SQL_SERVER=ecorutaserv.database.windows.net \
  AZURE_SQL_DATABASE=BD_ecoruta \
  AZURE_SQL_USER=ecoruta \
  AZURE_SQL_PASSWORD=ruta123eco. \
  FRONTEND_URL=https://tu-frontend.azurestaticapps.net
```

---

## Paso 3: Crear Repositorio Frontend

1. Crear un nuevo repositorio en GitHub: `gamlp-frontend`
2. Usar el código actual del frontend (sin server.ts ni backend/)
3. El repo debe contener:
   ```
   gamlp-frontend/
   ├── src/
   ├── public/
   ├── index.html
   ├── package.json
   ├── vite.config.ts
   ├── tsconfig.json
   ├── .env.example
   └── .gitignore
   ```

---

## Paso 4: Deploy Frontend en Azure Static Web Apps

### Opción A: Azure Portal (GUI)

1. Ir a [Azure Portal](https://portal.azure.com)
2. Crear recurso → "Static Web Apps"
3. Conectar repositorio de GitHub
4. Configurar:
   - Build details: **React**
   - App location: `/`
   - Output location: `dist`
5. Azure crea automáticamente un workflow de GitHub Actions
6. Al hacer push, se deploya automáticamente

### Opción B: Azure CLI

```bash
# Crear Static Web App
az staticwebapp create --name gamlp-frontend --resource-group gamlp-rg --source https://github.com/tu-usuario/gamlp-frontend --branch main --app-location "/" --output-location "dist"
```

---

## Paso 5: Configurar Variables de Entorno

### Frontend (.env en Azure Static Web Apps)

En Azure Portal → Static Web Apps → Configuration → Environment variables:

```
VITE_API_URL = https://gamlp-backend.azurewebsites.net
```

### Backend (App Service Configuration)

Las variables de entorno ya se configuraron en el Paso 2.

---

## Paso 6: Verificar CORS

En el backend, el `FRONTEND_URL` debe coincidir con la URL exacta del frontend:

```python
# En app.py
CORS(app, resources={r"/api/*": {"origins": os.getenv('FRONTEND_URL', '*')}})
```

Ejemplo:
```
FRONTEND_URL = https://gamlp-frontend.azurestaticapps.net
```

---

## Desarrollo Local

### Backend (独立)

```bash
cd backend-repo
python -m venv venv
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
cp .env.example .env  # Editar con tus credenciales
python app.py  # Corre en http://localhost:5000
```

### Frontend (独立)

```bash
cd gamlp-frontend
npm install
cp .env.example .env  # VITE_API_URL vacío para dev local
npm run dev  # Corre en http://localhost:5173
```

**Nota:** En desarrollo local, si `VITE_API_URL` está vacío, necesitarás configurar un proxy en `vite.config.ts` o usar CORS abierto en el backend.

### Proxy en vite.config.ts (para desarrollo local)

```typescript
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        }
      }
    }
  };
});
```

---

## Costos Estimados

| Servicio | Costo Mensual |
|----------|---------------|
| Azure Static Web Apps | **Gratis** |
| Azure App Service (B1 Linux) | **~$15-30** |
| Azure SQL Server (Basic) | **~$5** |
| **Total** | **~$20-35/mes** |

---

## Ventajas de la Separación

1. **Deploy independiente** — cambios en el frontend no requieren redeploy del backend
2. **Escalado separado** — el frontend es estático, el backend escala según carga
3. **CI/CD automático** — GitHub Actions deploya al hacer push
4. **Costos claros** — cada servicio se cobra por separado
5. **Mantenimiento más fácil** — código más limpio y organizado
