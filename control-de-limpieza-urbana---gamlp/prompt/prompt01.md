## Descripción

Hola querido asiste de desarrollo, necesito que me hagas una App para el
gobierno municipal de La Paz

Esta App tiene como objetivo lograr que la alcaldía logre visualizar y tomar
decisiones sobre el estado de una empresa de limpieza urbana. Esta empresa es
una empresa llama La Paz Limpia. La alcaldia no tiene control total sobre ella,
es decir, no puede tomar decisiones operativas directas. Se trata de una empresa
privada independiente. Asi que la página en general solo debe ser de
visualización, análisis y ayuda para la toma de decisiones.

## Especificación técnica y requerimientos de arquitectura para el desarrollo de una aplicación web full-stack.

Objetivo: Se solicita el diseño y la implementación de una aplicación web
interactiva que cumpla con los estándares de modularidad, mantenibilidad frente
a cambios frecuentes en el modelo de datos y capacidades de funcionamiento sin
conexión (offline).

1. Infraestructura y Stack Tecnológico:

   Base de Datos: Relacional, alojada en Microsoft Azure SQL Server. Nota
   crítica: El esquema de la base de datos está sujeto a modificaciones
   constantes (tipos de datos, restricciones y relaciones). La arquitectura de
   software debe garantizar que el impacto de estas modificaciones sea mínimo y
   localizado.

   Backend: Flask (Python).

   Frontend: React.js, seleccionado específicamente por su compatibilidad y
   rendimiento en la integración de mapas interactivos.

2. Patrones de Diseño y Arquitectura Solicitados:

   Backend (Flask): Implementar el patrón Repository + Service Layer. La
   persistencia de datos debe estar completamente desacoplada de la lógica de
   negocio. Cualquier cambio en el esquema de Azure SQL Server solo debe afectar
   a la capa de Repositorio, manteniendo la capa de Servicios intacta.

   Frontend (React): Implementar el patrón Custom Hooks + Server State
   Management (por ejemplo, utilizando TanStack Query / React Query). Se prohíbe
   explícitamente el uso de contenedores de estado global reactivos (como Redux
   o Zustand) para almacenar datos provenientes del servidor, evitando tratar el
   estado del servidor como estado local. El estado global solo se reservará
   para configuraciones de la interfaz de usuario que lo requieran
   estrictamente.

3. Interfaz y Estilos (UI/UX):

   Existe un archivo CSS base que define la identidad visual del proyecto. Toda
   la estructura de componentes de React debe adherirse estrictamente a las
   reglas, variables y clases definidas en dicho CSS base para asegurar la
   consistencia del diseño.

4. Capacidades de Aplicación Web Progresiva (PWA):

   La aplicación debe configurarse como una Progressive Web App (PWA) instalable
   en navegadores basados en Chromium (como Google Chrome).

   Es indispensable la implementación de Service Workers y estrategias de
   almacenamiento en caché (caching) que permitan, como mínimo, la visualización
   de los datos previamente cargados y el acceso a las funciones básicas del
   mapa interactivo cuando el dispositivo pierda la conexión a internet.

## Actores y funcionalidades

Estas son la funcionalidades de la GAMLP (Gobierno autónomo municipal de La Paz)

**GAMLP:** (es el único actor)

- Dashboard de gestión
- Visualización geográfica de reportes y puntos críticos
- Priorización de incidencias Seguimiento del estado de cada reporte
- Consulta de zonas con mayor concentración de problemas
- Visualización de indicadores
- Reportes, Tiempo de atención, Puntos críticos,
- Participación ciudadana
- Gestión del ecosistema de aliados (tal vez esto no lo deberiamos implementar)
- Valor Obtiene información estructurada para la toma de decisiones basada en
  datos y puede identificar dónde concentrar esfuerzos.

## Especificación técnica y requerimientos de arquitectura para el desarrollo de una aplicación web full-stack.

3. Interfaz y Estilos (UI/UX) - Dashboard de Gestión Operativa GAMLP Identidad
   Visual y Sistema de Diseño

   Concepto General: Una interfaz de supervisión que transmite control
   operativo, transparencia, optimización de recursos y confianza digital. El
   diseño debe ser moderno, limpio y altamente scannable (permitiendo al
   operador tomar decisiones en segundos a partir de datos visuales).

   Paleta de Colores: Se debe utilizar estrictamente el archivo CSS
   proporcionado. Las alertas operativas y estados de incidencias utilizarán la
   semántica del CSS base (Verde para estados resueltos/óptimos, Amarillo para
   atención preventiva/prioridad media, y Rojo para puntos críticos/prioridad
   alta).

Tipografía:

- Títulos, KPIs principales y Encabezados: Nunito Sans Bold o ExtraBold (para
  destacar métricas críticas como tiempos de atención o volumen de incidencias).
- Cuerpo de texto, tablas de datos y metadatos: Nunito Sans Regular.

- Íconos: Estilo lineal / outline fino con redondeo leve (Familias recomendadas:
  Phosphor Icons o Material Symbols Rounded). Los íconos deben representar
  conceptos de gestión urbana (alertas, geolocalización, estadísticas,
  tiempos/reloj, usuarios).

- Formas y Estructura: Componentes visuales con bordes redondeados (12px a 20px)
  para mantener la fluidez visual. Se evitará el uso de líneas divisorias duras;
  las secciones, paneles y kpis se delimitarán mediante contrastes de fondos de
  color y sombras suaves (elevation 2dp), permitiendo una interfaz limpia y
  libre de ruido visual.

Estructura General de la Interfaz (Dashboard de Control Integrado)

La aplicación se estructurará bajo un diseño de panel de control unificado,
optimizado para la monitorización en pantallas de supervisión o tabletas de
campo. La distribución espacial se dividirá en tres áreas principales:

- Barra de Navegación Superior (Header): Fijo (56px de alto), con la identidad
  institucional integrada y un selector de estado de conexión/sincronización
  PWA.
- Panel Lateral de Control (Sidebar): Filtros dinámicos de visualización,
  conmutadores de capas del mapa e indicadores clave de rendimiento (KPIs)
  globales en tiempo real.
- Zona Central de Operaciones: Dividida en una sección bimodal que aloja el Mapa
  de Calor Geográfico (2/3 del espacio) y la Tabla de Gestión y Priorización de
  Incidencias (1/3 del espacio).

Diseño Detallado por Módulos UI

1. Header Institucional

- Fondo institucional según el CSS base. Texto en contraste: "Sistema de Gestión
  de Incidencias - GAMLP".
- Extremo derecho: Badge dinámico que indica el estado del sistema ("ONLINE" /
  "MODO OFFLINE - Datos Locales").

2. Panel de Indicadores de Gestión (KPIs)

- Bloque de tarjetas superiores de acceso rápido que muestran métricas críticas
  con tipografía de gran tamaño:
  - Tiempo Promedio de Atención: Indicador en minutos/horas con microanimación
    de tendencia.
  - Índice de Participación Ciudadana: Volumen de reportes entrantes filtrados
    por hora.
  - Puntos Críticos Activos: Contador numérico destacado en color de alerta alta
    (Rojo).

3. Centro de Visualización Geográfica (Mapa del Municipio de La Paz)

- Mapa Base: Estilo minimalista claro para priorizar la lectura de los datos
  operativos superpuestos.
- Capa de Puntos Críticos: Renderizado de marcadores circulares con bordes
  definidos y sombras. El color del marcador indicará la severidad o acumulación
  de incidencias en la zona (Verde: Controlado, Amarillo: Concentración
  moderada, Rojo: Zona de alta concentración de problemas/Punto Crítico).
- Funcionalidad del Marcador (Popup Operativo): Al interactuar con un punto, se
  desplegará una tarjeta flotante estilizada con esquinas redondeadas que
  detalla:
  - ID del reporte y tipología de la incidencia.
  - Tiempo transcurrido desde la apertura del reporte.
  - Nivel de prioridad asignado automáticamente por el sistema.
  - Botón de acción rápida: "Asignar Cuadrilla / Cambiar Estado".
- Capas de Consulta: Conmutador flotante (FAB) en la esquina inferior del mapa
  para alternar entre la vista de "Incidencias Individuales" y la vista de
  "Zonas de Mayor Concentración" (Mapa de Calor / Heatmap).

4. Panel de Priorización y Seguimiento de Incidencias

- Estructura de tabla interactiva o lista de tarjetas de gestión vertical que
  permite el seguimiento del estado de cada reporte:
  - Estados Visuales: Etiquetas (badges) redondeadas con códigos de color claros
    para el ciclo de vida del reporte: [Abierto], [En Proceso], [Resuelto].
  - Control de Prioridades: Clasificación visual inmediata según la gravedad de
    la incidencia para facilitar la asignación de recursos del GAMLP.
  - Capacidad Offline (PWA): Cuando el sistema detecte pérdida de conexión, este
    panel mantendrá la capacidad de visualizar la lista de incidencias
    previamente cargadas en el último estado síncrono. Los intentos de cambio de
    estado realizados por el operador se encolarán visualmente con un ícono de
    "Sincronización Pendiente" hasta que se restablezca el servicio.

## Módulo de Analítica Avanzada y Diagnóstico Operativo

1. Contexto del Problema y Desafío de Datos

El sistema debe resolver una ineficiencia en la distribución de recursos
logísticos y de infraestructura urbana basada en cuatro premisas críticas:

1. **Asimetría en la demanda de contenedores:** Coexistencia de basureros con
   saturación crítica frecuente (alta demanda) frente a otros subutilizados.
2. **Desbalance en la flota de transporte:** Existencia de camiones recolectores
   con un desgaste acelerado por sobreuso, mientras otras unidades permanecen
   subutilizadas.
3. **Naturaleza histórica de los datos:** Los registros de vaciado, reportes de
   llenado y rutas realizadas acumulan una línea de tiempo histórica.
4. **Mutabilidad del dato:** Los registros de los reportes no son estáticos;
   cambian de estado cronológicamente (`Abierto` $\rightarrow$ `En Proceso`
   $\rightarrow$ `Resuelto`) y sufren modificaciones reactivas en sus metadatos
   a medida que se actualiza la base de datos en Azure SQL Server.

5. Indicadores y Estadísticas Críticas Obligatorias

Para mitigar este problema, el Dashboard de la zona central de operaciones debe
renderizar de forma obligatoria las siguientes métricas analíticas, detallando
su justificación técnica y el método de cálculo que el backend (Flask) procesará
a través de la capa de servicios:

A. Índice de Eficiencia en la Distribución de Contenedores (IEDC)

- **Razón de ser:** Identificar de forma matemática qué contenedores están mal
  ubicados o requieren un aumento de capacidad, permitiendo al GAMLP reubicar
  infraestructura desde zonas de baja demanda hacia puntos críticos recurrentes.
- **Método de Cálculo:** Para cada contenedor $i$ en un periodo $T$:

$$IEDC_i = \frac{\text{Número de Reportes de Saturación (>80\%)}}{\text{Frecuencia de Vaciado Programado}}$$

- **Interpretación en UI:** Valores significativamente mayores a 1.0 denotan un
  contenedor saturado antes de que el camión pase a recogerlo (Punto Crítico).
  Valores cercanos a 0.0 indican infraestructura subutilizada lista para ser
  reubicada.

B. Factor de Desgaste Equitativo de la Flota (FDEF)

- **Razón de ser:** Nivelar el ciclo de trabajo de los camiones de recolección
  del municipio para prolongar su vida útil y evitar cuellos de botella por
  camiones en mantenimiento correctivo.
- **Método de Cálculo:**

$$FDEF_c = \frac{\text{Horas de Operación Activa del Camión } c}{\text{Promedio Global de Horas de Operación de toda la Flota}}$$

- **Interpretación en UI:** Un $FDEF > 1.3$ se pintará con una alerta de
  prioridad alta (Rojo), indicando que el camión $c$ debe ser retenido o enviado
  a rutas de baja demanda para mitigar el sobreuso.

C. Análisis de Series Temporales: Tasa de Aceleración de Llenado Histórico

- **Razón de ser:** Predecir en qué momentos específicos del día, semana o mes
  colapsará una zona macrodistrital. El carácter histórico y mutable de los
  datos permite entrenar modelos agregados por ventanas de tiempo para
  anticiparse a los reportes ciudadanos.
- **Método de Cálculo:** Modelado de series temporales aplicando medias móviles
  integradas autorregresivas (ARIMA) o suavizado exponencial sobre el volumen de
  reportes semanales. En su forma simplificada para la UI, se calcula la
  derivada de la ocupación respecto al tiempo en horas pico:

$$\Delta Llenado = \frac{\text{Nivel de Llenado}_{t} - \text{Nivel de Llenado}_{t-1}}{\Delta t}$$

- **Interpretación en UI:** Un gráfico de líneas temporales proyectará las
  próximas 4, 12 y 24 horas. Si la pendiente ($\Delta Llenado$) se incrementa
  abruptamente en ciertos días festivos o comerciales, el sistema alertará
  proactivamente al GAMLP para modificar las rutas _antes_ de que los ciudadanos
  inicien los reportes en la PWA.

D. Tiempo Medio de Resolución de Incidencias Mutables (MTTR)

- **Razón de ser:** Monitorear el rendimiento de las cuadrillas del GAMLP
  midiendo cuánto tarda un reporte en cambiar desde su estado inicial `Abierto`
  hasta el estado final seguro `Resuelto`, aislando los tiempos en cola de los
  tiempos en tránsito.
- **Método de Cálculo:**

$$MTTR = \frac{\sum_{r=1}^{n} (\text{Fecha y Hora de Cierre}_r - \text{Fecha y Hora de Creación}_r)}{n}$$

- **Interpretación en UI:** Desplegado mediante un gráfico de velocímetro o
  barra de progreso en el panel de KPIs. Si el MTTR de una zona se eleva por
  encima del umbral permitido, la zona del mapa de calor aumentará su intensidad
  visual de manera proporcional.

3. Comportamiento y Reactividad en la UI (UX de los Datos)

- **Sincronización de Datos Mutables:** Dado que los registros cambian
  constantemente en Azure SQL Server, la librería de gestión de estado del
  servidor en React (TanStack Query) debe ejecutar invalidaciones de caché
  programadas (_refetch intervals_) específicas para las tarjetas de KPIs. Al
  mutar el estado de un reporte de "En Proceso" a "Resuelto", las gráficas de
  series temporales y el cálculo de MTTR deben recalcularse e incrementar el
  indicador de éxito con una microanimación fluida.
- **Persistencia Offline de Métricas:** En caso de pérdida de conectividad, el
  Dashboard congelará las últimas gráficas e indicadores calculados
  exitosamente, mostrando un indicador visual de "Datos históricos en caché"
  para que el operador del GAMLP mantenga el contexto analítico del
  comportamiento de la ciudad incluso sin conexión activa a la red.

## Stack Tecnológico

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Python Flask (API REST)
- **Base de Datos**: Azure SQL Server
- **Estado Global**: TanStack Query + Zustand (para offline)
- **Mapas**: Leaflet.js o Mapbox GL (con capas de heatmap)
- **PWA**: Vite PWA Plugin con estrategia de caché

## Logging

- Se pide implementar un logging simple con un único rol (alcadía). Es el único
  usuario.

## Logging y Monitoreo

El sistema debe permitir descargar reportes en PDF con lineas gráficas
predefinidas. Puedes usar la librerias que gustes, y crear un formato faltos que
más a delante pueda ser más personalizado. Los datos que contenga este informe
deben incluir:

- Registro de acciones del operador (quién, qué, cuándo)
- Notificaciones de errores de sincronización
- Reporte de incidentes técnicos (log en consola + Azure App Insights)

## Base de datos

Esta es la base de datos, esta en un servidor de SQL Server en Azure. Necesito
que crees las variables de entorno `.env` para guardar las contraseñas

```SQL
-- ============================================================
-- SCRIPT COMPLETO - GESTIÓN DE RESIDUOS + LA PAZ LIMPIA
-- CORREGIDO PARA SQL SERVER / AZURE SQL
-- ============================================================

-- ---------- GRUPO CIUDADANO (Verde) ----------

CREATE TABLE Macrodistrito (
    id_macrodistrito INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(MAX) NULL
);
GO

CREATE TABLE TipoProblema (
    id_tipo_problema INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(MAX) NULL
);
GO

CREATE TABLE EstadoReporte (
    id_estado INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(30) NOT NULL
);
GO

CREATE TABLE Usuario (
    id_usuario INT IDENTITY(1,1) PRIMARY KEY,
    nombre_completo NVARCHAR(150) NOT NULL,
    correo NVARCHAR(100) NOT NULL UNIQUE,
    celular NVARCHAR(20) NOT NULL,
    fecha_nacimiento DATE NULL,
    foto_url NVARCHAR(255) NULL,
    rol NVARCHAR(20) NOT NULL DEFAULT 'ciudadano'
        CHECK (rol IN ('ciudadano', 'operario', 'administrador', 'conductor')),
    fecha_registro DATETIME NOT NULL DEFAULT GETDATE(),
    ultimo_acceso DATETIME NULL
);
GO

CREATE TABLE ContenedorBasura (
    id_contenedor INT IDENTITY(1,1) PRIMARY KEY,
    codigo_qr NVARCHAR(100) NULL,  -- <<--- CORREGIDO (nombre y tipo)
    ubicacion_lat DECIMAL(10,8) NULL,
    ubicacion_lng DECIMAL(11,8) NULL,
    capacidad NVARCHAR(20) NULL,
    estado NVARCHAR(30) NULL,
    id_macrodistrito INT NULL,
    FOREIGN KEY (id_macrodistrito) REFERENCES Macrodistrito(id_macrodistrito)
);
GO

CREATE TABLE Reporte (
    id_reporte INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,
    fecha_hora_reporte DATETIME NOT NULL DEFAULT GETDATE(),
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    direccion_texto NVARCHAR(255) NULL,
    id_tipo_problema INT NOT NULL,
    id_contenedor INT NULL,
    id_macrodistrito INT NOT NULL,
    foto_url NVARCHAR(255) NULL,
    id_estado INT NOT NULL,
    comentarios_adicionales NVARCHAR(MAX) NULL,
    fecha_actualizacion_estado DATETIME NULL,
    prioridad NVARCHAR(10) NOT NULL DEFAULT 'media'
        CHECK (prioridad IN ('baja', 'media', 'alta', 'critica')),
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),
    FOREIGN KEY (id_tipo_problema) REFERENCES TipoProblema(id_tipo_problema),
    FOREIGN KEY (id_contenedor) REFERENCES ContenedorBasura(id_contenedor),
    FOREIGN KEY (id_macrodistrito) REFERENCES Macrodistrito(id_macrodistrito),
    FOREIGN KEY (id_estado) REFERENCES EstadoReporte(id_estado)
);
GO

-- ---------- GRUPO GAMLP (Azul) ----------

CREATE TABLE HistorialEstadoReporte (
    id_historial INT IDENTITY(1,1) PRIMARY KEY,
    id_reporte INT NOT NULL,
    id_estado INT NOT NULL,
    fecha_cambio DATETIME NOT NULL DEFAULT GETDATE(),
    id_usuario_modificador INT NOT NULL,
    FOREIGN KEY (id_reporte) REFERENCES Reporte(id_reporte),
    FOREIGN KEY (id_estado) REFERENCES EstadoReporte(id_estado),
    FOREIGN KEY (id_usuario_modificador) REFERENCES Usuario(id_usuario)
);
GO

CREATE TABLE PuntoPrioritario (
    id_punto_prioritario INT IDENTITY(1,1) PRIMARY KEY,
    id_reporte INT NOT NULL,
    fecha_priorizacion DATETIME NOT NULL DEFAULT GETDATE(),
    id_usuario_priorizo INT NOT NULL,
    nivel_prioridad NVARCHAR(10) NOT NULL
        CHECK (nivel_prioridad IN ('alta', 'critica')),
    observaciones NVARCHAR(MAX) NULL,
    asignado_a_ruta BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (id_reporte) REFERENCES Reporte(id_reporte),
    FOREIGN KEY (id_usuario_priorizo) REFERENCES Usuario(id_usuario)
);
GO

-- ---------- GRUPO LA PAZ LIMPIA (Naranja) ----------

CREATE TABLE VehiculoRecoleccion (
    id_vehiculo INT IDENTITY(1,1) PRIMARY KEY,
    placa NVARCHAR(10) NOT NULL UNIQUE,
    marca NVARCHAR(50) NULL,
    modelo NVARCHAR(50) NULL,
    tipo_vehiculo NVARCHAR(20) NOT NULL
        CHECK (tipo_vehiculo IN ('compactador', 'caja', 'camion_volquete')),
    capacidad_volumen DECIMAL(10,2) NULL,
    capacidad_peso DECIMAL(10,2) NULL,
    estado_vehiculo NVARCHAR(20) NOT NULL DEFAULT 'operativo'
        CHECK (estado_vehiculo IN ('operativo', 'mantenimiento', 'fuera_servicio')),
    nivel_combustible DECIMAL(5,2) NULL,
    kilometraje_actual DECIMAL(10,2) NULL,
    consumo_promedio DECIMAL(5,2) NULL,
    ultimo_mantenimiento DATE NULL
);
GO

CREATE TABLE Chofer (
    id_chofer INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,
    numero_licencia NVARCHAR(20) NOT NULL UNIQUE,
    fecha_vencimiento_licencia DATE NULL,
    tipo_licencia NVARCHAR(10) NULL,
    disponible BIT NOT NULL DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);
GO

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
        CHECK (estado_ruta IN ('activa', 'inactiva'))
);
GO

-- <<--- TABLA CORREGIDA (RutaContenedor) con PK compuesta y FKs --->>
CREATE TABLE RutaContenedor (
    id_ruta INT NOT NULL,
    id_contenedor INT NOT NULL,
    PRIMARY KEY (id_ruta, id_contenedor),
    FOREIGN KEY (id_ruta) REFERENCES RutaRecoleccion(id_ruta),
    FOREIGN KEY (id_contenedor) REFERENCES ContenedorBasura(id_contenedor)
);
GO

CREATE TABLE AsignacionRuta (
    id_asignacion_ruta INT IDENTITY(1,1) PRIMARY KEY,
    id_ruta INT NOT NULL,
    id_vehiculo INT NOT NULL,
    id_chofer INT NOT NULL,
    fecha_asignacion DATE NOT NULL,
    kilometraje_inicial DECIMAL(10,2) NULL,
    kilometraje_final DECIMAL(10,2) NULL,
    combustible_inicial DECIMAL(5,2) NULL,
    combustible_final DECIMAL(5,2) NULL,
    novedades NVARCHAR(MAX) NULL,
    FOREIGN KEY (id_ruta) REFERENCES RutaRecoleccion(id_ruta),
    FOREIGN KEY (id_vehiculo) REFERENCES VehiculoRecoleccion(id_vehiculo),
    FOREIGN KEY (id_chofer) REFERENCES Chofer(id_chofer)
);
GO

CREATE TABLE AtencionReporte (
    id_atencion INT IDENTITY(1,1) PRIMARY KEY,
    id_reporte INT NOT NULL,
    id_asignacion_ruta INT NOT NULL,
    id_operario INT NOT NULL,
    fecha_atencion DATETIME NOT NULL DEFAULT GETDATE(),
    descripcion_atencion NVARCHAR(MAX) NULL,
    foto_antes_url NVARCHAR(255) NULL,
    foto_despues_url NVARCHAR(255) NULL,
    insumos_utilizados NVARCHAR(MAX) NULL,
    tiempo_empleado_minutos INT NULL,
    FOREIGN KEY (id_reporte) REFERENCES Reporte(id_reporte),
    FOREIGN KEY (id_asignacion_ruta) REFERENCES AsignacionRuta(id_asignacion_ruta),
    FOREIGN KEY (id_operario) REFERENCES Usuario(id_usuario)
);
GO

CREATE TABLE RegistroCombustible (
    id_registro INT IDENTITY(1,1) PRIMARY KEY,
    id_vehiculo INT NOT NULL,
    fecha_registro DATETIME NOT NULL DEFAULT GETDATE(),
    litros_cargados DECIMAL(10,2) NULL,
    kilometraje_registro DECIMAL(10,2) NULL,
    costo_por_litro DECIMAL(8,2) NULL,
    proveedor NVARCHAR(100) NULL,
    FOREIGN KEY (id_vehiculo) REFERENCES VehiculoRecoleccion(id_vehiculo)
);
GO

-- ---------- GRUPO COMÚN (Canje y Reciclaje) (Morado) ----------

CREATE TABLE PuntoReciclaje (
    id_punto INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    direccion NVARCHAR(255) NOT NULL,
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    horario_atencion NVARCHAR(100) NULL,
    telefono NVARCHAR(20) NULL,
    tipo_punto NVARCHAR(15) NOT NULL
        CHECK (tipo_punto IN ('entrega', 'canje', 'ambos')),
    estado NVARCHAR(10) NOT NULL DEFAULT 'activo'
        CHECK (estado IN ('activo', 'inactivo'))
);
GO

CREATE TABLE CategoriaCanje (
    id_categoria INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(MAX) NULL
);
GO

CREATE TABLE ItemCanje (
    id_item INT IDENTITY(1,1) PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(MAX) NULL,
    costo_creditos INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen_url NVARCHAR(255) NULL,
    fecha_inicio DATE NULL,
    fecha_fin DATE NULL,
    activo BIT NOT NULL DEFAULT 1,
    FOREIGN KEY (id_categoria) REFERENCES CategoriaCanje(id_categoria)
);
GO

CREATE TABLE Canje (
    id_canje INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_item INT NOT NULL,
    id_punto INT NOT NULL,
    fecha_solicitud DATETIME NOT NULL DEFAULT GETDATE(),
    fecha_validacion DATETIME NULL,
    codigo_validacion NVARCHAR(50) NOT NULL UNIQUE,
    estado_canje NVARCHAR(15) NOT NULL DEFAULT 'solicitado'
        CHECK (estado_canje IN ('solicitado', 'validado', 'usado')),
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),
    FOREIGN KEY (id_item) REFERENCES ItemCanje(id_item),
    FOREIGN KEY (id_punto) REFERENCES PuntoReciclaje(id_punto)
);
GO

CREATE TABLE EntregaResiduos (
    id_entrega INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_punto INT NOT NULL,
    fecha_entrega DATETIME NOT NULL DEFAULT GETDATE(),
    materiales NVARCHAR(MAX) NOT NULL,
    peso_kg DECIMAL(8,2) NULL,
    eco_creditos_otorgados INT NOT NULL,
    verificado BIT NOT NULL DEFAULT 0,
    id_verificador INT NULL,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),
    FOREIGN KEY (id_punto) REFERENCES PuntoReciclaje(id_punto),
    FOREIGN KEY (id_verificador) REFERENCES Usuario(id_usuario)
);
GO

CREATE TABLE MovimientoEcoCredito (
    id_movimiento INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,
    tipo NVARCHAR(10) NOT NULL
        CHECK (tipo IN ('ingreso', 'egreso')),
    concepto NVARCHAR(20) NOT NULL
        CHECK (concepto IN ('reporte_valido', 'entrega_residuos', 'canje', 'ajuste')),
    monto INT NOT NULL,
    fecha_hora DATETIME NOT NULL DEFAULT GETDATE(),
    id_referencia INT NULL,
    descripcion NVARCHAR(255) NULL,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);
GO

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================

```
