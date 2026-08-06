import random
import math
import uuid

# Centro aproximado de La Paz
LAT_CENTER = -16.5000
LNG_CENTER = -68.1200

def generate_mock_containers(num_containers=30):
    containers = []
    estados = ['Activo', 'Activo', 'Lleno', 'Lleno', 'Medio', 'Dañado'] # Pesos para Lleno y Activo
    
    for i in range(1, num_containers + 1):
        # Dispersión aleatoria alrededor del centro (aprox +/- 0.05 grados, ~5km)
        lat = LAT_CENTER + random.uniform(-0.04, 0.04)
        lng = LNG_CENTER + random.uniform(-0.04, 0.04)
        estado = random.choice(estados)
        
        containers.append({
            'id_contenedor': 100 + i, # Evitar conflictos con los primeros 5
            'codigo_qr': f'CB-SIM-{i:03d}',
            'ubicacion_lat': round(lat, 5),
            'ubicacion_lng': round(lng, 5),
            'capacidad': random.choice(['240L', '360L', '1100L']),
            'estado': estado,
            'id_macrodistrito': random.randint(1, 5)
        })
    return containers

def distance_km(lat1, lon1, lat2, lon2):
    # Fórmula de Haversine simple para distancias
    R = 6371.0 # Radio de la Tierra en km
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = (math.sin(dlat / 2)**2) + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * (math.sin(dlon / 2)**2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    return R * c

def simulate_optimal_route(containers, start_lat, start_lng):
    # Implementación de IA (Algoritmo Vecino Más Cercano) para TSP
    unvisited = [c for c in containers if c['estado'] == 'Lleno']
    
    if not unvisited:
        return []

    route = []
    current_lat, current_lng = start_lat, start_lng
    
    while unvisited:
        # Encontrar el más cercano
        closest = None
        min_dist = float('inf')
        
        for container in unvisited:
            dist = distance_km(current_lat, current_lng, container['ubicacion_lat'], container['ubicacion_lng'])
            if dist < min_dist:
                min_dist = dist
                closest = container
                
        route.append(closest)
        unvisited.remove(closest)
        current_lat, current_lng = closest['ubicacion_lat'], closest['ubicacion_lng']
        
    return route

def generate_mock_routes(num_routes=20):
    import json
    zonas_base = [
        "San Miguel", "Achumani", "Irpavi", "Bolognia", "Miraflores Sur",
        "Villa Fátima", "Villa San Antonio", "Pampahasi", "Villa Copacabana",
        "Villa El Carmen", "Tembladerani", "Pasankeri", "Llojeta", "Següencoma",
        "Mallasa", "Mallasilla", "Aranjuez", "Achachicala", "Vino Tinto", "Pura Pura"
    ]
    
    routes = []
    
    for i in range(1, num_routes + 1):
        zona = zonas_base[i % len(zonas_base)]
        # Centro aproximado
        origen_lat = LAT_CENTER + random.uniform(-0.06, 0.06)
        origen_lng = LNG_CENTER + random.uniform(-0.06, 0.06)
        
        # Destino (a 1-2 km)
        destino_lat = origen_lat + random.uniform(-0.015, 0.015)
        destino_lng = origen_lng + random.uniform(-0.015, 0.015)
        
        # Generar puntos intermedios (GeoJSON simple)
        puntos = []
        for p in range(3):
            plat = origen_lat + (destino_lat - origen_lat) * ((p+1)/4) + random.uniform(-0.005, 0.005)
            plng = origen_lng + (destino_lng - origen_lng) * ((p+1)/4) + random.uniform(-0.005, 0.005)
            # GeoJSON usa [longitud, latitud]
            puntos.append([round(plng, 5), round(plat, 5)])
            
        puntos_json = json.dumps({"type": "LineString", "coordinates": puntos})
        
        routes.append({
            'id_ruta': 100 + i,
            'nombre': f'Ruta {zona} ({i})',
            'descripcion': f'Ruta de recolección Zona {zona} generada por simulación',
            'origen_lat': round(origen_lat, 5),
            'origen_lng': round(origen_lng, 5),
            'destino_lat': round(destino_lat, 5),
            'destino_lng': round(destino_lng, 5),
            'puntos_intermedios': puntos_json,
            'dias_semana': random.choice(['Lun,Mie,Vie', 'Mar,Jue,Sab', 'Lun,Mar,Mie,Jue,Vie,Sab', 'Dom']),
            'hora_inicio': f'{random.randint(5,9):02d}:00:00',
            'hora_fin': f'{random.randint(12,17):02d}:00:00',
            'estado_ruta': 'activa',
            'num_contenedores': random.randint(5, 15),
            'distancia_km': round(distance_km(origen_lat, origen_lng, destino_lat, destino_lng) * 1.5, 2)
        })
        
    return routes
