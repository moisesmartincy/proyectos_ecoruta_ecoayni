-- ============================================================
-- DATOS DE EJEMPLO: RUTAS DE RECOLECCIÓN - LA PAZ
-- Formato GeoJSON para campo puntos_intermedios
-- ============================================================
-- NOTA: GeoJSON usa [lng, lat] (longitud, latitud)
-- El componente Leaflet convierte automáticamente a [lat, lng]
-- ============================================================

-- Limpiar datos existentes (opcional)
-- DELETE FROM RutaContenedor;
-- DELETE FROM RutaRecoleccion;
-- DBCC CHECKIDENT ('RutaRecoleccion', RESEED, 0);

-- ============================================================
-- RUTA 1: Centro Histórico
-- Zona: Desde Mercado Lanza hasta Plaza San Francisco
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Centro Histórico',
    'Recolección principal del centro de La Paz, Mercado Lanza - Plaza San Francisco',
    -16.49520000, -68.13510000,  -- Origen: Mercado Lanza
    -16.50010000, -68.12750000,  -- Destino: Plaza San Francisco
    '{"type": "LineString", "coordinates": [[-68.1340, -16.4965], [-68.1325, -16.4978], [-68.1310, -16.4985], [-68.1295, -16.4992]]}',
    'Lun,Mar,Mie,Jue,Vie',
    '06:00', '14:00',
    'activa'
);

-- ============================================================
-- RUTA 2: Zona Sur (Cota Cota)
-- Zona: Desde Villa Fátima hasta Cota Cota
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Zona Sur - Cota Cota',
    'Recolección zona sur residencial, Villa Fátima - Cota Cota',
    -16.50500000, -68.11500000,  -- Origen: Villa Fátima
    -16.53500000, -68.09500000,  -- Destino: Cota Cota
    '{"type": "LineString", "coordinates": [[-68.1130, -16.5080], [-68.1100, -16.5120], [-68.1070, -16.5180], [-68.1040, -16.5240], [-68.1000, -16.5300]]}',
    'Lun,Mar,Mie,Jue,Vie',
    '05:30', '13:30',
    'activa'
);

-- ============================================================
-- RUTA 3: Zona El Alto (16 de Julio)
-- Zona: Mercado Rodriguez hasta 16 de Julio
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'El Alto - 16 de Julio',
    'Ruta de alta densidad poblacional en El Alto',
    -16.48500000, -68.15000000,  -- Origen: Mercado Rodríguez
    -16.47500000, -68.17000000,  -- Destino: 16 de Julio
    '{"type": "LineString", "coordinates": [[-68.1520, -16.4860], [-68.1550, -16.4870], [-68.1580, -16.4880], [-68.1620, -16.4890], [-68.1660, -16.4900]]}',
    'Lun,Mar,Mie,Jue,Vie,Sab',
    '05:00', '12:00',
    'activa'
);

-- ============================================================
-- RUTA 4: Zona Calacoto
-- Zona: Av. Arce hasta Calacoto
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Calacoto - Arce',
    'Zona comercial y residencial de alta densidad',
    -16.50200000, -68.11000000,  -- Origen: Av. Arce
    -16.52000000, -68.09800000,  -- Destino: Calacoto
    '{"type": "LineString", "coordinates": [[-68.1080, -16.5040], [-68.1060, -16.5080], [-68.1040, -16.5120], [-68.1010, -16.5160]]}',
    'Mar,Jue,Sab',
    '06:30', '15:00',
    'activa'
);

-- ============================================================
-- RUTA 5: Zona Cotahuma
-- Zona: San Antonio - Cotahuma
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Cotahuma - San Antonio',
    'Ruta de pendiente alta en zona norte',
    -16.49000000, -68.14000000,  -- Origen: San Antonio
    -16.48000000, -68.14500000,  -- Destino: Cotahuma
    '{"type": "LineString", "coordinates": [[-68.1410, -16.4910], [-68.1420, -16.4920], [-68.1430, -16.4930], [-68.1440, -16.4940]]}',
    'Mie,Sab',
    '07:00', '15:00',
    'activa'
);

-- ============================================================
-- RUTA 6: Zona Periférica (Inactiva de ejemplo)
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Periférica Norte',
    'Ruta temporal suspendida por mantenimiento vial',
    -16.47000000, -68.13000000,  -- Origen: Av. Periférica
    -16.46500000, -68.15500000,  -- Destino: Zona norte
    '{"type": "LineString", "coordinates": [[-68.1320, -16.4710], [-68.1350, -16.4720], [-68.1400, -16.4730], [-68.1450, -16.4740], [-68.1500, -16.4750]]}',
    'Vie',
    '08:00', '12:00',
    'inactiva'
);

-- ============================================================
-- RUTA 7: Zona Mallasa
-- ============================================================
INSERT INTO RutaRecoleccion (
    nombre, descripcion,
    origen_lat, origen_lng,
    destino_lat, destino_lng,
    puntos_intermedios,
    dias_semana, hora_inicio, hora_fin,
    estado_ruta
) VALUES (
    'Mallasa - Zona Sur',
    'Recolección de zona residencial de bajos recursos',
    -16.53000000, -68.10500000,  -- Origen: Entrada Mallasa
    -16.54500000, -68.09000000,  -- Destino: Zona profunda
    '{"type": "LineString", "coordinates": [[-68.1030, -16.5320], [-68.1010, -16.5350], [-68.0980, -16.5380], [-68.0950, -16.5410], [-68.0920, -16.5440]]}',
    'Lun,Mie,Vie',
    '06:00', '14:00',
    'activa'
);

-- ============================================================
-- ASIGNAR CONTENEDORES A RUTAS (ejemplo)
-- Suponiendo que existen contenedores con IDs 1-15
-- ============================================================
-- Ruta 1: Centro Histórico (5 contenedores)
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (1, 1);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (1, 2);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (1, 3);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (1, 4);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (1, 5);

-- Ruta 2: Zona Sur (4 contenedores)
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (2, 6);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (2, 7);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (2, 8);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (2, 9);

-- Ruta 3: El Alto (6 contenedores)
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 10);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 11);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 12);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 13);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 14);
INSERT INTO RutaContenedor (id_ruta, id_contenedor) VALUES (3, 15);

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
