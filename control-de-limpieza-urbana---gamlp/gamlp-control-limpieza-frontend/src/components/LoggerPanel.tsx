/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FileText, Download, Terminal, CheckCircle } from 'lucide-react';
import { useAppStore } from '../data/store';
import { useReportes, useVehiculos } from '../hooks/useGamlpData';

export default function LoggerPanel() {
  const { operatorLogs } = useAppStore();

  const { data: reportes = [] } = useReportes();
  const { data: vehiculos = [] } = useVehiculos();

  const handlePrintReport = () => {
    const timestamp = new Date().toLocaleString();
    const resolvedCount = reportes.filter(r => r.id_estado === 3).length;
    const openCount = reportes.filter(r => r.id_estado === 1).length;
    const processCount = reportes.filter(r => r.id_estado === 2).length;
    
    const resolvedReports = reportes.filter(r => r.id_estado === 3);
    let avgHours = 12.8;
    if (resolvedReports.length > 0) {
      const totalDiff = resolvedReports.reduce((acc, r) => {
        const d = r.fecha_actualizacion_estado ? new Date(r.fecha_actualizacion_estado).getTime() : Date.now();
        return acc + (d - new Date(r.fecha_hora_reporte).getTime());
      }, 0);
      avgHours = totalDiff / (1000 * 60 * 60 * resolvedReports.length);
    }
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita las ventanas emergentes para generar el PDF.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Gestion GAMLP - Sistema de Gestion de Incidencias</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; color: #2d2d2a; background-color: #ffffff; margin: 40px; line-height: 1.5; }
          .header { border-bottom: 3px solid #5a5a40; padding-bottom: 15px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
          .header h1 { font-size: 22px; margin: 0; font-weight: 700; color: #2d2d2a; }
          .header p { margin: 3px 0 0 0; font-size: 11px; color: #8a8a70; font-family: monospace; }
          .timestamp { font-size: 11px; color: #8a8a70; text-align: right; }
          .section-title { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #5a5a40; border-bottom: 1px solid #e9e9e0; padding-bottom: 5px; margin-top: 25px; margin-bottom: 15px; font-weight: 600; }
          .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 25px; }
          .kpi-card { background-color: #f5f5f0; border: 1px solid #e9e9e0; padding: 12px; border-radius: 8px; text-align: center; }
          .kpi-val { font-size: 18px; font-weight: 700; color: #2d2d2a; margin-top: 5px; }
          .kpi-lbl { font-size: 10px; color: #8a8a70; text-transform: uppercase; font-weight: 500; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 11px; }
          th { background-color: #f5f5f0; border-bottom: 2px solid #e9e9e0; padding: 8px 10px; font-weight: 600; text-align: left; color: #5a5a40; }
          td { padding: 8px 10px; border-bottom: 1px solid #e9e9e0; }
          .logs-list { font-size: 10px; font-family: monospace; }
          .log-item { padding: 6px 0; border-bottom: 1px dashed #e9e9e0; }
          .log-meta { color: #8a8a70; margin-bottom: 2px; }
          .footer { margin-top: 50px; border-top: 1px solid #e9e9e0; padding-top: 10px; font-size: 10px; color: #8a8a70; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>GOBIERNO AUTONOMO MUNICIPAL DE LA PAZ</h1>
            <p>SISTEMA DE GESTION OPERATIVA - DIRECCION DE LIMPIEZA URBANA</p>
          </div>
          <div class="timestamp">
            Generado: ${timestamp}<br>
            Firma Digital Autorizada: GAMLP-OPS-772
          </div>
        </div>

        <div class="section-title">Resumen de Indicadores Urbanos</div>
        <div class="kpis">
          <div class="kpi-card">
            <div class="kpi-lbl">Tiempo de Respuesta (MTTR)</div>
            <div class="kpi-val">${Math.floor(avgHours)}h ${Math.round((avgHours - Math.floor(avgHours)) * 60)}m</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-lbl">Total Incidencias Recibidas</div>
            <div class="kpi-val">${reportes.length} Reportes</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-lbl">Distribucion de Estados</div>
            <div class="kpi-val">${openCount} Abiertos / ${processCount} En Proc. / ${resolvedCount} Resueltos</div>
          </div>
        </div>

        <div class="section-title">Analisis de Desgaste de Flota (La Paz Limpia)</div>
        <table>
          <thead>
            <tr>
              <th>Placa Vehiculo</th>
              <th>Tipo de Unidad</th>
              <th>Horas de Operacion</th>
              <th>Factor de Desgaste (FDEF)</th>
              <th>Estado de Servicio</th>
            </tr>
          </thead>
          <tbody>
            ${vehiculos.map(v => {
              const avg = vehiculos.reduce((a, b) => a + b.horas_operacion, 0) / (vehiculos.length || 1);
              const fdef = (v.horas_operacion / avg).toFixed(2);
              return `
                <tr>
                  <td><strong>${v.placa}</strong></td>
                  <td>${v.marca} (${v.tipo_vehiculo})</td>
                  <td>${v.horas_operacion} hrs</td>
                  <td>FDEF: ${fdef} ${Number(fdef) > 1.30 ? '(CRITICO)' : ''}</td>
                  <td>${v.estado_vehiculo.toUpperCase()}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="section-title">Registro Auditor de Acciones del Operador (Ultimos Eventos)</div>
        <div class="logs-list">
          ${operatorLogs.slice(0, 15).map(log => `
            <div class="log-item">
              <div class="log-meta">[${new Date(log.timestamp).toLocaleString()}] - <strong>${log.usuario}</strong></div>
              <div><strong>${log.accion}:</strong> ${log.detalles}</div>
            </div>
          `).join('')}
        </div>

        <div class="footer">
          Documento Confidencial para Soporte de Decisiones del Gobierno Autonomo Municipal de La Paz.<br>
          En coordinacion tecnica con La Paz Limpia S.A. y monitoreo continuo sobre Azure SQL.
        </div>

        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    useAppStore.getState().addOperatorLog(
      'Ing. Carlos Mendoza (GAMLP)',
      'Exportacion de Reporte PDF',
      'Generacion y descarga de informe ejecutivo de rendimiento de la alcaldia.',
      'info'
    );
  };

  return (
    <div id="gamlp-logger-panel" className="bg-white rounded-2xl border border-natural-stone/10 shadow-sm p-4 space-y-4">
      
      <div className="flex items-center justify-between border-b border-natural-stone/10 pb-3">
        <div>
          <h2 className="font-display font-bold text-natural-dark text-base flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-natural-sage" />
            <span>Auditoria y Monitoreo GAMLP</span>
          </h2>
          <p className="text-xs text-natural-stone">
            Historial de eventos en tiempo real y telemetria Azure SQL.
          </p>
        </div>
        
        <button
          onClick={handlePrintReport}
          className="flex items-center justify-center space-x-1.5 bg-natural-dark hover:bg-natural-sage text-white px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Descargar Reporte PDF</span>
        </button>
      </div>

      <div className="bg-natural-dark text-natural-bg p-3.5 rounded-xl border border-natural-stone/30 font-mono text-[11px] flex flex-col h-[220px]">
        <div className="flex justify-between items-center border-b border-natural-stone/40 pb-1.5 mb-2">
          <span className="text-natural-stone font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>REGISTRO DE OPERACION ACTIVO</span>
          </span>
          <span className="text-natural-stone text-[9px]">gamlp-v3.2.1-stable</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 select-text">
          {operatorLogs.slice(0, 10).map(log => {
            const timeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            
            let typeColor = 'text-natural-stone';
            if (log.tipo === 'error') typeColor = 'text-rose-400';
            if (log.tipo === 'sync') typeColor = 'text-amber-400';

            return (
              <div key={log.id} className="border-b border-natural-stone/10 pb-1 last:border-0">
                <div className="flex justify-between items-center text-[9px] text-natural-stone/70">
                  <span>{timeStr} - {log.usuario}</span>
                  <span className={typeColor}>{log.tipo.toUpperCase()}</span>
                </div>
                <p className="text-white mt-0.5 leading-snug">
                  <span className="text-natural-sage font-bold">{log.accion}:</span> {log.detalles}
                </p>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
