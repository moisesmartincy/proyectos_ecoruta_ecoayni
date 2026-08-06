/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, AlertTriangle } from 'lucide-react';
import { useReportes } from '../hooks/useGamlpData';
import { macrodistritos, getNombreMacrodistrito, getNombreTipoProblema } from '../data/referenceData';

export default function IncidentsTable() {
  const { data: reportes = [] } = useReportes();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMacrodistrict, setSelectedMacrodistrict] = useState<string>('all');
  const [selectedEstado, setSelectedEstado] = useState<string>('all');
  const [selectedPrioridad, setSelectedPrioridad] = useState<string>('all');

  const filteredReports = reportes.filter(report => {
    const matchesSearch = report.direccion_texto?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          report.comentarios_adicionales?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMacro = selectedMacrodistrict === 'all' || report.id_macrodistrito === Number(selectedMacrodistrict);
    const matchesEstado = selectedEstado === 'all' || report.id_estado === Number(selectedEstado);
    const matchesPrioridad = selectedPrioridad === 'all' || report.prioridad === selectedPrioridad;
    return matchesSearch && matchesMacro && matchesEstado && matchesPrioridad;
  });

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'critica': return 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
      case 'alta': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'media': return 'bg-amber-100 text-amber-800 border-amber-300';
      default: return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  const getStatusStyle = (status: number) => {
    switch (status) {
      case 3: return 'bg-emerald-500/10 text-emerald-700 border-emerald-300';
      case 2: return 'bg-amber-500/10 text-amber-700 border-amber-300';
      default: return 'bg-rose-500/10 text-rose-700 border-rose-300';
    }
  };

  return (
    <div id="gamlp-incidents-table" className="bg-white rounded-2xl border border-natural-stone/10 shadow-sm p-4 space-y-4">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-natural-stone/10 pb-4">
        <div>
          <h2 className="font-display font-bold text-natural-dark text-base">
            Panel de Seguimiento de Incidencias
          </h2>
          <p className="text-xs text-natural-stone">
            Visualización del ciclo de vida de incidencias en coordinación con La Paz Limpia.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-2 items-center bg-natural-bg/25 p-2 rounded-xl border border-natural-stone/10">
        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-natural-stone" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por dirección..."
            className="w-full bg-white border border-natural-stone/20 rounded-lg pl-8 pr-3 py-1.5 text-xs text-natural-dark outline-none focus:border-natural-sage"
          />
        </div>

        <div className="w-full md:w-44">
          <select value={selectedMacrodistrict} onChange={(e) => setSelectedMacrodistrict(e.target.value)}
            className="w-full bg-white border border-natural-stone/20 rounded-lg px-2.5 py-1.5 text-xs text-natural-dark outline-none focus:border-natural-sage">
            <option value="all">Macrodistrito: Todos</option>
            {macrodistritos.map(m => (
              <option key={m.id_macrodistrito} value={m.id_macrodistrito}>{m.nombre}</option>
            ))}
          </select>
        </div>

        <div className="w-full md:w-40">
          <select value={selectedEstado} onChange={(e) => setSelectedEstado(e.target.value)}
            className="w-full bg-white border border-natural-stone/20 rounded-lg px-2.5 py-1.5 text-xs text-natural-dark outline-none focus:border-natural-sage">
            <option value="all">Estado: Todos</option>
            <option value="1">Abierto</option>
            <option value="2">En Proceso</option>
            <option value="3">Resuelto</option>
          </select>
        </div>

        <div className="w-full md:w-40">
          <select value={selectedPrioridad} onChange={(e) => setSelectedPrioridad(e.target.value)}
            className="w-full bg-white border border-natural-stone/20 rounded-lg px-2.5 py-1.5 text-xs text-natural-dark outline-none focus:border-natural-sage">
            <option value="all">Prioridad: Todas</option>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
            <option value="critica">Critica</option>
          </select>
        </div>
        
        <button
          onClick={() => { setSearchQuery(''); setSelectedMacrodistrict('all'); setSelectedEstado('all'); setSelectedPrioridad('all'); }}
          className="text-xs text-natural-stone hover:text-natural-dark font-mono px-2 py-1 underline underline-offset-2 shrink-0 cursor-pointer"
        >
          Limpiar Filtros
        </button>
      </div>

      <div className="overflow-x-auto border border-natural-stone/15 rounded-xl">
        {filteredReports.length > 0 ? (
          <table className="w-full text-left border-collapse" id="incidents-datatable">
            <thead>
              <tr className="bg-natural-bg border-b border-natural-stone/15 text-[10px] font-mono text-natural-stone uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold">Reporte</th>
                <th className="py-2.5 px-3 font-semibold">Ubicación</th>
                <th className="py-2.5 px-3 font-semibold">Fecha / Antigüedad</th>
                <th className="py-2.5 px-3 font-semibold">Prioridad</th>
                <th className="py-2.5 px-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-natural-stone/10 text-xs">
              {filteredReports.map(report => {
                const macroName = getNombreMacrodistrito(report.id_macrodistrito);
                const problemType = getNombreTipoProblema(report.id_tipo_problema);
                
                const dateObj = new Date(report.fecha_hora_reporte);
                const now = new Date();
                const isToday = dateObj.toDateString() === now.toDateString();
                const timeString = isToday 
                  ? `Hoy, ${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` 
                  : dateObj.toLocaleDateString([], { day: '2-digit', month: 'short' });

                return (
                  <tr key={`tbl-row-${report.id_reporte}`} className="hover:bg-natural-bg/10 transition-colors">
                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono font-bold text-natural-dark">#{report.id_reporte}</span>
                          <span className="text-[10px] bg-natural-sage/10 text-natural-sage px-1 rounded font-mono">{macroName}</span>
                        </div>
                        <p className="font-display font-semibold text-natural-dark leading-snug">{problemType}</p>
                        {report.id_contenedor && (
                          <p className="text-[10px] text-natural-stone font-mono">Contenedor QR: {report.id_contenedor}</p>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 max-w-[180px] truncate" title={report.direccion_texto || ''}>
                      <span className="text-natural-dark font-sans">{report.direccion_texto}</span>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-natural-stone">
                      <div className="space-y-0.5">
                        <p className="text-natural-dark font-medium">{timeString}</p>
                        {report.id_estado !== 3 && (
                          <p className="text-[10px] text-rose-600 font-sans">
                            {(() => {
                              const elapsed = Date.now() - Date.parse(report.fecha_hora_reporte);
                              const hours = Math.floor(elapsed / (1000 * 60 * 60));
                              return hours <= 0 ? 'Abierto recientemente' : `En cola hace ${hours}h`;
                            })()}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${getPriorityStyle(report.prioridad)}`}>
                        {report.prioridad.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border font-semibold ${getStatusStyle(report.id_estado)}`}>
                        {report.id_estado === 3 ? 'Resuelto' : report.id_estado === 2 ? 'En Proceso' : 'Abierto'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center space-y-2 text-natural-stone">
            <AlertTriangle className="w-8 h-8 mx-auto text-natural-stone/50" />
            <p className="font-display font-medium text-sm text-natural-dark">No se encontraron coincidencias</p>
            <p className="text-xs">Intente flexibilizar los terminos de busqueda o los selectores de filtros del encabezado.</p>
          </div>
        )}
      </div>

    </div>
  );
}
