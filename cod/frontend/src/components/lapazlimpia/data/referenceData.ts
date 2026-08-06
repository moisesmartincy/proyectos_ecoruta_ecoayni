/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Tablas de referencia estática del sistema GAMLP.
 * Solo se incluyen los macrodistritos necesarios para resolver IDs a nombres.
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

export const getNombreMacrodistrito = (id: number): string =>
  macrodistritos.find(m => m.id_macrodistrito === id)?.nombre || `Macro #${id}`;
