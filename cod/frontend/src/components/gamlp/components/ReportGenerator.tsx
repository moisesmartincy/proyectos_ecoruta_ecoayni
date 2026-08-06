/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Download, Calendar, FileText } from 'lucide-react';
import { useReportes, useVehiculos } from '../hooks/useGamlpData';
import { getNombreMacrodistrito, getNombreTipoProblema } from '../data/referenceData';

function getDefaultDateRange() {
  const now = new Date();
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  return {
    start: firstDayLastMonth.toISOString().split('T')[0],
    end: lastDayLastMonth.toISOString().split('T')[0],
  };
}

export default function ReportGenerator() {
  const defaultRange = getDefaultDateRange();
  const [startDate, setStartDate] = useState(defaultRange.start);
  const [endDate, setEndDate] = useState(defaultRange.end);

  const { data: reportes = [] } = useReportes();
  const { data: vehiculos = [] } = useVehiculos();

  const filteredReports = reportes.filter(r => {
    const reportDate = new Date(r.fecha_hora_reporte);
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    return reportDate >= start && reportDate <= end;
  });

  const handleGenerate = () => {
    const timestamp = new Date().toLocaleString();
    const resolvedCount = filteredReports.filter(r => r.id_estado === 3).length;
    const openCount = filteredReports.filter(r => r.id_estado === 1).length;
    const processCount = filteredReports.filter(r => r.id_estado === 2).length;

    const resolvedReports = filteredReports.filter(r => r.id_estado === 3);
    let avgHours = 0;
    if (resolvedReports.length > 0) {
      const totalDiff = resolvedReports.reduce((acc, r) => {
        const d = r.fecha_actualizacion_estado ? new Date(r.fecha_actualizacion_estado).getTime() : Date.now();
        return acc + (d - new Date(r.fecha_hora_reporte).getTime());
      }, 0);
      avgHours = totalDiff / (1000 * 60 * 60 * resolvedReports.length);
    }

    const formatShortDate = (d: string) => new Date(d).toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita las ventanas emergentes para generar el PDF.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte GAMLP - ${startDate} al ${endDate}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: system-ui, sans-serif; color: #2d2d2a; background: #fff; padding: 40px; line-height: 1.5; font-size: 12px; }
          .header { border-bottom: 3px solid #2d2d2a; padding-bottom: 15px; margin-bottom: 25px; }
          .header h1 { font-size: 20px; font-weight: 700; }
          .header p { font-size: 11px; color: #666; margin-top: 3px; }
          .meta { display: flex; justify-content: space-between; font-size: 10px; color: #888; margin-top: 8px; }
          .section { margin-top: 20px; }
          .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e5e5e5; padding-bottom: 5px; margin-bottom: 12px; }
          .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
          .kpi { background: #f5f5f5; border: 1px solid #e5e5e5; padding: 12px; border-radius: 6px; text-align: center; }
          .kpi-value { font-size: 20px; font-weight: 700; margin-top: 4px; }
          .kpi-label { font-size: 9px; color: #888; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
          th { background: #f5f5f5; border-bottom: 2px solid #e5e5e5; padding: 8px; text-align: left; font-weight: 600; font-size: 10px; text-transform: uppercase; }
          td { padding: 8px; border-bottom: 1px solid #e5e5e5; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 9px; font-weight: 600; }
          .badge-critica { background: #fee2e2; color: #991b1b; }
          .badge-alta { background: #fef3c7; color: #92400e; }
          .badge-media { background: #fef9c3; color: #854d0e; }
          .badge-baja { background: #dcfce7; color: #166534; }
          .badge-abierto { background: #fee2e2; color: #991b1b; }
          .badge-proceso { background: #fef3c7; color: #92400e; }
          .badge-resuelto { background: #dcfce7; color: #166534; }
          .footer { margin-top: 40px; border-top: 1px solid #e5e5e5; padding-top: 10px; font-size: 10px; color: #888; text-align: center; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>GOBIERNO AUTONOMO MUNICIPAL DE LA PAZ</h1>
          <p>SISTEMA DE GESTION DE INCIDENCIAS - DIRECCION DE LIMPIEZA URBANA</p>
          <div class="meta">
            <span>Periodo: ${formatShortDate(startDate)} al ${formatShortDate(endDate)}</span>
            <span>Generado: ${timestamp}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Resumen del Periodo</div>
          <div class="kpi-row">
            <div class="kpi">
              <div class="kpi-label">Total Reportes</div>
              <div class="kpi-value">${filteredReports.length}</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Abiertos</div>
              <div class="kpi-value" style="color: #dc2626">${openCount}</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">En Proceso</div>
              <div class="kpi-value" style="color: #d97706">${processCount}</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Resueltos</div>
              <div class="kpi-value" style="color: #16a34a">${resolvedCount}</div>
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi">
              <div class="kpi-label">Tiempo Medio Respuesta</div>
              <div class="kpi-value">${Math.floor(avgHours)}h ${Math.round((avgHours - Math.floor(avgHours)) * 60)}m</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Tasa de Resolucion</div>
              <div class="kpi-value">${filteredReports.length > 0 ? Math.round((resolvedCount / filteredReports.length) * 100) : 0}%</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Criticos Activos</div>
              <div class="kpi-value" style="color: #dc2626">${filteredReports.filter(r => r.id_estado !== 3 && (r.prioridad === 'critica' || r.prioridad === 'alta')).length}</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Flota Operativa</div>
              <div class="kpi-value">${vehiculos.length}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Detalle de Reportes (${filteredReports.length} registros)</div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Ubicacion</th>
                <th>Macrodistrito</th>
                <th>Prioridad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${filteredReports.map(r => {
                const prioridadClass = r.prioridad === 'critica' ? 'badge-critica' : r.prioridad === 'alta' ? 'badge-alta' : r.prioridad === 'media' ? 'badge-media' : 'badge-baja';
                const estadoClass = r.id_estado === 1 ? 'badge-abierto' : r.id_estado === 2 ? 'badge-proceso' : 'badge-resuelto';
                const estadoText = r.id_estado === 1 ? 'Abierto' : r.id_estado === 2 ? 'En Proceso' : 'Resuelto';
                return `
                  <tr>
                    <td><strong>#${r.id_reporte}</strong></td>
                    <td>${formatShortDate(r.fecha_hora_reporte)}</td>
                    <td>${getNombreTipoProblema(r.id_tipo_problema)}</td>
                    <td>${r.direccion_texto || '-'}</td>
                    <td>${getNombreMacrodistrito(r.id_macrodistrito)}</td>
                    <td><span class="badge ${prioridadClass}">${r.prioridad.toUpperCase()}</span></td>
                    <td><span class="badge ${estadoClass}">${estadoText}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">Estado de Flota</div>
          <table>
            <thead>
              <tr>
                <th>Placa</th>
                <th>Marca/Modelo</th>
                <th>Tipo</th>
                <th>Horas Operacion</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${vehiculos.map(v => `
                <tr>
                  <td><strong>${v.placa}</strong></td>
                  <td>${v.marca} ${v.modelo}</td>
                  <td>${v.tipo_vehiculo}</td>
                  <td>${v.horas_operacion} hrs</td>
                  <td>${v.estado_vehiculo.toUpperCase()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="footer">
          Documento generado por el Sistema de Gestion de Incidencias - GAMLP<br>
          Periodo: ${formatShortDate(startDate)} al ${formatShortDate(endDate)} | Total reportes: ${filteredReports.length}
        </div>

        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div id="gamlp-report-generator" className="space-y-6">
      
      <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-natural-dark text-natural-bg rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-natural-dark text-base">
              Generador de Reportes PDF
            </h2>
            <p className="text-xs text-natural-stone">
              Genere informes ejecutivos filtrados por rango de fechas.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm space-y-4">
        <div className="border-b border-natural-stone/10 pb-3">
          <h3 className="font-display font-bold text-sm text-natural-dark flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-natural-sage" />
            <span>Seleccionar Periodo</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-mono text-natural-stone uppercase tracking-wider">
              Fecha Inicio
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-white border border-natural-stone/20 rounded-lg px-3 py-2 text-sm text-natural-dark outline-none focus:border-natural-sage font-mono"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-mono text-natural-stone uppercase tracking-wider">
              Fecha Fin
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-white border border-natural-stone/20 rounded-lg px-3 py-2 text-sm text-natural-dark outline-none focus:border-natural-sage font-mono"
            />
          </div>
        </div>

        <div className="bg-natural-bg/50 p-3 rounded-xl flex items-center justify-between">
          <div className="text-xs text-natural-stone">
            <span className="font-bold text-natural-dark">{filteredReports.length}</span> reportes encontrados en el periodo seleccionado
          </div>
          <button
            onClick={handleGenerate}
            disabled={filteredReports.length === 0}
            className="flex items-center space-x-2 bg-natural-dark hover:bg-natural-sage disabled:bg-natural-stone disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Generar Reporte PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm">
        <h3 className="font-display font-bold text-sm text-natural-dark mb-3">Vista Previa del Periodo</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="bg-natural-bg/30 p-3 rounded-xl">
            <p className="text-2xl font-bold text-natural-dark">{filteredReports.length}</p>
            <p className="text-[10px] text-natural-stone uppercase">Total</p>
          </div>
          <div className="bg-rose-50 p-3 rounded-xl">
            <p className="text-2xl font-bold text-rose-600">{filteredReports.filter(r => r.id_estado === 1).length}</p>
            <p className="text-[10px] text-rose-700 uppercase">Abiertos</p>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl">
            <p className="text-2xl font-bold text-amber-600">{filteredReports.filter(r => r.id_estado === 2).length}</p>
            <p className="text-[10px] text-amber-700 uppercase">En Proceso</p>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl">
            <p className="text-2xl font-bold text-emerald-600">{filteredReports.filter(r => r.id_estado === 3).length}</p>
            <p className="text-[10px] text-emerald-700 uppercase">Resueltos</p>
          </div>
        </div>
      </div>

    </div>
  );
}
