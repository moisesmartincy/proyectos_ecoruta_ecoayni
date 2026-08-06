/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BarChart3, AlertTriangle, HelpCircle, Activity, TrendingUp, RefreshCw } from 'lucide-react';
import { useAnalitica } from '../hooks/useGamlpData';

export default function AnalyticsPanel() {
  const [showHelp, setShowHelp] = useState<string | null>(null);

  const { data: analytics, isLoading, isFetching } = useAnalitica();

  if (isLoading || !analytics) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-natural-stone/10 shadow-sm flex flex-col items-center justify-center space-y-3 min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-natural-sage animate-spin" />
        <p className="text-sm font-medium text-natural-dark font-sans">
          Cargando analisis estádístico sobre reportes de La Paz Limpia...
        </p>
      </div>
    );
  }

  const containerEfficiencyList = analytics.iedc || [];
  const fleetList = analytics.fdef || [];
  const timeSeries = analytics.time_series || { historico: [], proyecciones: [] };

  const criticalContainers = containerEfficiencyList.filter((c: any) => c.iedc > 1.3);
  const underutilizedContainers = containerEfficiencyList.filter((c: any) => c.iedc < 0.4);

  const p12 = timeSeries.proyecciones?.find((p: any) => p.ventana === "+12h") || { delta_llenado: 3.1 };
  const deltaLlenado = p12.delta_llenado || 3.1;
  const isSlopeCritical = deltaLlenado > 2.0;

  const chartWidth = 400;
  const chartHeight = 130;
  const chartDays = timeSeries.historico || [];
  const maxVal = 100;

  const getSvgCoordinates = (index: number, val: number) => {
    const x = (index / (Math.max(1, chartDays.length - 1))) * (chartWidth - 50) + 35;
    const y = chartHeight - ((val / maxVal) * (chartHeight - 30) + 15);
    return { x, y };
  };

  const historicPoints = chartDays.map((val: any, idx: number) => {
    const scaledVal = Math.min(95, (val.reportes_acumulados || 10) * 2.5);
    const { x, y } = getSvgCoordinates(idx, scaledVal);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div id="gamlp-analytics-panel" className="space-y-6">

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* SECTION A: Container Efficiency (IEDC) */}
        <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-natural-stone/10 pb-2">
            <h3 className="font-display font-bold text-natural-dark text-sm flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-natural-sage" />
              <span>A. Indice de Eficiencia de Contenedores (IEDC)</span>
            </h3>
            <div className="flex items-center space-x-2">
              {isFetching && <RefreshCw className="w-3 h-3 text-natural-stone animate-spin" />}
              <button onClick={() => setShowHelp(showHelp === 'iedc' ? null : 'iedc')}
                className="text-natural-stone hover:text-natural-dark transition-colors">
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showHelp === 'iedc' && (
            <div className="bg-natural-bg/60 p-3 rounded-lg text-xs leading-relaxed text-natural-dark font-mono border border-natural-stone/20">
              <p className="font-bold mb-1 font-sans text-natural-sage">Formula de Calculo:</p>
              <p>IEDC_i = (Reportes de Saturacion &gt; 80%) / (Frecuencia de Vaciado Semanal)</p>
              <p className="mt-1 font-sans">
                <strong>Interpretacion:</strong> IEDC &gt; 1.3 (Rojo) indica contenedores sobrecargados. IEDC &lt; 0.4 indica subutilizacion.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl space-y-1">
                <p className="text-[10px] text-rose-800 font-mono font-bold uppercase tracking-wider">
                  Puntos Criticos (Saturacion)
                </p>
                {criticalContainers.length > 0 ? (
                  <div className="space-y-2 mt-2">
                    {criticalContainers.slice(0, 3).map((c: any) => (
                      <div key={`crit-${c.id_contenedor}`} className="flex justify-between items-center text-[11px] border-b border-rose-100 pb-1 last:border-0 last:pb-0">
                        <span className="font-mono text-rose-900 font-semibold">{c.codigo_qr}</span>
                        <span className="bg-rose-600 text-white font-mono px-1.5 py-0.5 rounded text-[10px] font-bold">IEDC: {c.iedc}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-rose-700 italic text-[11px] pt-1">No hay contenedores criticos registrados.</p>
                )}
              </div>

              <div className="bg-natural-bg/50 border border-natural-stone/20 p-3 rounded-xl space-y-1">
                <p className="text-[10px] text-natural-sage font-mono font-bold uppercase tracking-wider">
                  Subutilizados (A Reubicar)
                </p>
                {underutilizedContainers.length > 0 ? (
                  <div className="space-y-2 mt-2">
                    {underutilizedContainers.slice(0, 3).map((c: any) => (
                      <div key={`sub-${c.id_contenedor}`} className="flex justify-between items-center text-[11px] border-b border-natural-stone/10 pb-1 last:border-0 last:pb-0">
                        <span className="font-mono text-natural-dark font-medium">{c.codigo_qr}</span>
                        <span className="bg-natural-sage text-white font-mono px-1.5 py-0.5 rounded text-[10px] font-bold">IEDC: {c.iedc}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-natural-stone italic text-[11px] pt-1">Sin contenedores subutilizados.</p>
                )}
              </div>
            </div>

            {criticalContainers.length > 0 && underutilizedContainers.length > 0 && (
              <div className="bg-natural-bg/30 border border-natural-stone/20 p-3 rounded-xl space-y-2">
                <div className="flex items-center space-x-1.5 text-[10px] font-mono text-natural-sage font-bold uppercase tracking-wider">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Sugerencia Analitica de Reubicacion</span>
                </div>
                <p className="text-xs text-natural-dark font-sans leading-normal">
                  Se sugiere reubicar el contenedor subutilizado <strong className="font-mono">{underutilizedContainers[0].codigo_qr}</strong> hacia la zona comercial saturada de <strong className="font-mono">{criticalContainers[0].codigo_qr}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION B: Fleet Wear and Tear (FDEF) */}
        <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-natural-stone/10 pb-2">
            <h3 className="font-display font-bold text-natural-dark text-sm flex items-center space-x-2">
              <Activity className="w-4 h-4 text-natural-sage" />
              <span>B. Factor de Desgaste Equitativo de la Flota (FDEF)</span>
            </h3>
            <button onClick={() => setShowHelp(showHelp === 'fdef' ? null : 'fdef')}
              className="text-natural-stone hover:text-natural-dark transition-colors">
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>

          {showHelp === 'fdef' && (
            <div className="bg-natural-bg/60 p-3 rounded-lg text-xs leading-relaxed text-natural-dark font-mono border border-natural-stone/20">
              <p className="font-bold mb-1 font-sans text-natural-sage">Formula de Calculo:</p>
              <p>FDEF_c = (Horas de Operacion Activa) / (Promedio Global de Horas de la Flota)</p>
              <p className="mt-1 font-sans">
                <strong>Interpretacion:</strong> FDEF &gt; 1.3 (Rojo) denota desgaste critico por sobreuso.
              </p>
            </div>
          )}

          <div className="space-y-3.5">
            <div className="space-y-2.5">
              {fleetList.map((v: any) => {
                const isOverused = v.fdef > 1.3;
                const isUnderused = v.fdef < 0.7;
                
                let barColor = 'bg-natural-sage';
                let textColor = 'text-natural-sage';
                if (isOverused) { barColor = 'bg-rose-500'; textColor = 'text-rose-600 font-bold'; }
                else if (isUnderused) { barColor = 'bg-slate-400'; textColor = 'text-slate-500'; }

                return (
                  <div key={`veh-${v.id_vehiculo}`} className="text-xs space-y-1 bg-natural-bg/25 p-2 rounded-lg border border-natural-stone/10">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-natural-dark">{v.placa}</span>
                        <span className="text-[10px] text-natural-stone">({v.marca_modelo})</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-mono text-natural-stone">{v.horas_operacion} hrs</span>
                        <span className={`font-mono text-[11px] ${textColor}`}>
                          FDEF: {v.fdef} {isOverused && '(Critico)'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="h-2 w-full bg-natural-stone/15 rounded-full overflow-hidden flex items-center">
                      <div className={`h-full ${barColor} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.min(100, (v.fdef / 2) * 100)}%` }}></div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[9px] uppercase font-mono text-emerald-600">
                        {v.horas_operacion > 0 ? 'Activo' : 'Sin datos'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* SECTION C: Series Temporales line chart */}
      <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-natural-stone/10 pb-2">
          <div className="space-y-0.5">
            <h3 className="font-display font-bold text-natural-dark text-sm flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-rose-600" />
              <span>C. Tasa de Aceleracion de Llenado Historico (Series Temporales)</span>
            </h3>
            <p className="text-[10px] text-natural-stone font-mono">
              Modelado de demanda urbana acumulada en ventanas de tiempo de 24 horas (Azure SQL)
            </p>
          </div>
          <button onClick={() => setShowHelp(showHelp === 'timeseries' ? null : 'timeseries')}
            className="text-natural-stone hover:text-natural-dark transition-colors">
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {showHelp === 'timeseries' && (
          <div className="bg-natural-bg/60 p-3 rounded-lg text-xs leading-relaxed text-natural-dark font-mono border border-natural-stone/20">
            <p className="font-bold mb-1 font-sans text-natural-sage">Calculo Diferencial de Pendiente:</p>
            <p>La pendiente (Delta Llenado) mide la velocidad instantanea de acumulacion.</p>
            <p className="mt-1">Delta Llenado = (Nivel_t - Nivel_t-1) / Delta_t</p>
          </div>
        )}

        {isSlopeCritical ? (
          <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl flex items-start space-x-2.5 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-950 space-y-1">
              <p className="font-bold font-display uppercase tracking-tight">
                Alerta de Aceleracion Critica (Pendiente: +{deltaLlenado})
              </p>
              <p className="font-sans leading-normal">
                La tasa de aceleracion proyectada supera el umbral estable. Se aconseja despachar camiones compactadores adicionales hacia los macrodistritos <strong>Max Paredes</strong> y <strong>Centro</strong>.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs text-emerald-900 font-medium font-sans">
              Aceleracion de residuos estable. Las frecuencias vigentes son suficientes para amortiguar el flujo historico.
            </span>
          </div>
        )}

        <div className="w-full flex justify-center py-2" id="timeseries-chart-container">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full max-w-lg h-auto overflow-visible select-none">
            {[0.25, 0.5, 0.75, 1].map((val, idx) => {
              const y = chartHeight - (val * (chartHeight - 30) + 15);
              return (<line key={`grid-${idx}`} x1={35} y1={y} x2={chartWidth - 15} y2={y} stroke="#e9e9e0" strokeDasharray="3,3" strokeWidth={1} />);
            })}
            <line x1={35} y1={chartHeight - 15} x2={chartWidth - 15} y2={chartHeight - 15} stroke="#8a8a70" strokeWidth={1} />
            {chartDays.map((val: any, idx: number) => {
              const x = (idx / (Math.max(1, chartDays.length - 1))) * (chartWidth - 50) + 35;
              return (<text key={`lbl-x-${idx}`} x={x} y={chartHeight - 2} textAnchor="middle" className="font-mono text-[9px] fill-natural-stone">{val.dia}</text>);
            })}
            {[0, 50, 100].map((val, idx) => {
              const percent = val / maxVal;
              const y = chartHeight - (percent * (chartHeight - 30) + 15);
              return (<text key={`lbl-y-${idx}`} x={28} y={y + 3} textAnchor="end" className="font-mono text-[9px] fill-natural-stone">{val}%</text>);
            })}
            <polyline fill="none" stroke="#2d2d2a" strokeWidth={1.5} strokeDasharray="4,2" points={historicPoints} opacity="0.6" />
            <polyline fill="none" stroke={isSlopeCritical ? '#e11d48' : '#5a5a40'} strokeWidth={3} points={historicPoints} />
            {chartDays.map((val: any, idx: number) => {
              const scaledVal = Math.min(95, (val.reportes_acumulados || 10) * 2.5);
              const { x, y } = getSvgCoordinates(idx, scaledVal);
              return (
                <g key={`pts-${idx}`} className="group">
                  <circle cx={x} cy={y} r={4} className={isSlopeCritical ? 'fill-rose-600 stroke-white stroke-2' : 'fill-natural-sage stroke-white stroke-2'} />
                  <text x={x} y={y - 8} textAnchor="middle" className="font-mono text-[8px] font-bold fill-natural-dark">{val.reportes_acumulados} rep</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex justify-center space-x-6 text-[10px] font-mono text-natural-dark pt-1">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-0.5 border-t border-dashed border-natural-dark/60 inline-block"></span>
            <span>Tendencia Historica Registrada (GAMLP)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`w-5 h-1 inline-block ${isSlopeCritical ? 'bg-rose-600' : 'bg-natural-sage'}`}></span>
            <span>Modelo Predictivo (Tiempo Real)</span>
          </div>
        </div>
      </div>

    </div>
  );
}
