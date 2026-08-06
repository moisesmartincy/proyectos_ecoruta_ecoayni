/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Macrodistrito {
  id_macrodistrito: number;
  nombre: string;
  descripcion: string;
}

export interface TipoProblema {
  id_tipo_problema: number;
  nombre: string;
  descripcion: string;
}

export interface EstadoReporte {
  id_estado: number;
  nombre: string;
}

export interface Usuario {
  id_usuario: number;
  nombre_completo: string;
  correo: string;
  celular: string;
  fecha_nacimiento: string;
  foto_url: string | null;
  rol: 'ciudadano' | 'operario' | 'administrador' | 'conductor';
  fecha_registro: string;
  ultimo_acceso: string | null;
}

export interface ContenedorBasura {
  id_contenedor: number;
  codigo_qr: string | null;
  ubicacion_lat: number;
  ubicacion_lng: number;
  capacidad: string;
  estado: 'Optimo' | 'Saturado' | 'Dañado' | 'Mantenimiento';
  id_macrodistrito: number;
}

export interface Reporte {
  id_reporte: number;
  id_usuario: number;
  fecha_hora_reporte: string;
  latitud: number;
  longitud: number;
  direccion_texto: string | null;
  id_tipo_problema: number;
  id_contenedor: number | null;
  id_macrodistrito: number;
  foto_url: string | null;
  id_estado: number;
  comentarios_adicionales: string | null;
  fecha_actualizacion_estado: string | null;
  prioridad: 'baja' | 'media' | 'alta' | 'critica';
}

export interface HistorialEstadoReporte {
  id_historial: number;
  id_reporte: number;
  id_estado: number;
  fecha_cambio: string;
  id_usuario_modificador: number;
}

export interface PuntoPrioritario {
  id_punto_prioritario: number;
  id_reporte: number;
  fecha_priorizacion: string;
  id_usuario_priorizo: number;
  nivel_prioridad: 'alta' | 'critica';
  observaciones: string | null;
  asignado_a_ruta: boolean;
}

export interface VehiculoRecoleccion {
  id_vehiculo: number;
  placa: string;
  marca: string;
  modelo: string;
  tipo_vehiculo: 'compactador' | 'caja' | 'camion_volquete';
  capacidad_volumen: number;
  capacidad_peso: number;
  estado_vehiculo: 'operativo' | 'mantenimiento' | 'fuera_servicio';
  nivel_combustible: number;
  kilometraje_actual: number;
  consumo_promedio: number;
  ultimo_mantenimiento: string;
  horas_operacion: number;
}

export interface Chofer {
  id_chofer: number;
  id_usuario: number;
  numero_licencia: string;
  fecha_vencimiento_licencia: string;
  tipo_licencia: string;
  disponible: boolean;
}

export interface RutaRecoleccion {
  id_ruta: number;
  nombre: string;
  descripcion: string;
  origen_lat: number;
  origen_lng: number;
  destino_lat: number;
  destino_lng: number;
  puntos_intermedios: string | null;
  dias_semana: string;
  hora_inicio: string;
  hora_fin: string;
  estado_ruta: 'activa' | 'inactiva';
}

export interface RutaContenedor {
  id_ruta: number;
  id_contenedor: number;
}

export interface AsignacionRuta {
  id_asignacion_ruta: number;
  id_ruta: number;
  id_vehiculo: number;
  id_chofer: number;
  fecha_asignacion: string;
  kilometraje_inicial: number | null;
  kilometraje_final: number | null;
  combustible_inicial: number | null;
  combustible_final: number | null;
  novedades: string | null;
}

export interface AtencionReporte {
  id_atencion: number;
  id_reporte: number;
  id_asignacion_ruta: number;
  id_operario: number;
  fecha_atencion: string;
  descripcion_atencion: string | null;
  foto_antes_url: string | null;
  foto_despues_url: string | null;
  insumos_utilizados: string | null;
  tiempo_empleado_minutos: number | null;
}

export interface RegistroCombustible {
  id_registro: number;
  id_vehiculo: number;
  fecha_registro: string;
  litros_cargados: number;
  kilometraje_registro: number;
  costo_por_litro: number;
  proveedor: string;
}

export interface OperatorActionLog {
  id: string;
  usuario: string;
  accion: string;
  detalles: string;
  timestamp: string;
  tipo: 'info' | 'sync' | 'error';
}
