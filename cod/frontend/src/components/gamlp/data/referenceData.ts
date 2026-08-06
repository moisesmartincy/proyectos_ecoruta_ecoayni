/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Tablas de referencia de la base de datos Azure SQL.
 * Solo se exponen los campos necesarios para resolver IDs a nombres.
 */

export const macrodistritos: { id_macrodistrito: number; nombre: string }[] = [
  { id_macrodistrito: 1, nombre: 'Centro' },
  { id_macrodistrito: 2, nombre: 'Cotahuma' },
  { id_macrodistrito: 3, nombre: 'Max Paredes' },
  { id_macrodistrito: 4, nombre: 'San Antonio' },
  { id_macrodistrito: 5, nombre: 'Sur' },
  { id_macrodistrito: 6, nombre: 'Periférica' },
  { id_macrodistrito: 7, nombre: 'Mallasa' },
];

export const tipoProblemas: { id_tipo_problema: number; nombre: string }[] = [
  { id_tipo_problema: 1, nombre: 'Acumulación de basura en acera' },
  { id_tipo_problema: 2, nombre: 'Contenedor saturado (>80%)' },
  { id_tipo_problema: 3, nombre: 'Microbasural clandestino' },
  { id_tipo_problema: 4, nombre: 'Contenedor dañado / vandalizado' },
  { id_tipo_problema: 5, nombre: 'Escombros o residuos de poda' },
];

export const getNombreMacrodistrito = (id: number): string =>
  macrodistritos.find(m => m.id_macrodistrito === id)?.nombre || `Macro #${id}`;

export const getNombreTipoProblema = (id: number): string =>
  tipoProblemas.find(p => p.id_tipo_problema === id)?.nombre || 'Incidencia';
