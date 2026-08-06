/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlertTriangle, CheckCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useSystemAlerts } from '../data/store';

export default function SystemAlertsPanel() {
  const { alerts } = useSystemAlerts();

  const getAlertIcon = (tipo: string) => {
    switch (tipo) {
      case 'error':
        return <WifiOff className="w-4 h-4 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default:
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    }
  };

  const getAlertStyles = (tipo: string) => {
    switch (tipo) {
      case 'error':
        return 'bg-rose-50 border-rose-200 text-rose-800';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      default:
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
    }
  };

  return (
    <div id="gamlp-system-alerts" className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-natural-dark text-natural-bg rounded-xl">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-natural-dark text-base">
                Estado del Sistema
              </h2>
              <p className="text-xs text-natural-stone">
                Monitoreo de conectividad y alertas críticas del servidor Azure SQL.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-emerald-700 font-mono">ONLINE</span>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-natural-stone/10 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <Wifi className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-mono text-natural-stone uppercase">Conexión</span>
          </div>
          <p className="text-lg font-bold text-emerald-600">Activa</p>
          <p className="text-[10px] text-natural-stone mt-1">Azure SQL Server</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-natural-stone/10 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <RefreshCw className="w-4 h-4 text-natural-sage" />
            <span className="text-xs font-mono text-natural-stone uppercase">Última Sincronización</span>
          </div>
          <p className="text-lg font-bold text-natural-dark">Tiempo Real</p>
          <p className="text-[10px] text-natural-stone mt-1">Polling cada 5-15s</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-natural-stone/10 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-mono text-natural-stone uppercase">Alertas Activas</span>
          </div>
          <p className={`text-lg font-bold ${alerts.length > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {alerts.length}
          </p>
          <p className="text-[10px] text-natural-stone mt-1">Requieren atención</p>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-2xl border border-natural-stone/10 shadow-sm p-4 space-y-4">
        <div className="border-b border-natural-stone/10 pb-3">
          <h3 className="font-display font-bold text-natural-dark text-sm flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Registro de Alertas del Sistema</span>
          </h3>
          <p className="text-[10px] text-natural-stone mt-1">
            Solo se muestran errores críticos y advertencias de conectividad.
          </p>
        </div>

        {alerts.length > 0 ? (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div 
                key={alert.id} 
                className={`p-3 rounded-xl border ${getAlertStyles(alert.tipo)} flex items-start space-x-3`}
              >
                <div className="shrink-0 mt-0.5">
                  {getAlertIcon(alert.tipo)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold">{alert.accion}</p>
                    <span className="text-[9px] font-mono opacity-70">
                      {new Date(alert.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] mt-1 opacity-80">{alert.detalles}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <CheckCircle className="w-10 h-10 mx-auto text-emerald-400 mb-3" />
            <p className="text-sm font-medium text-natural-dark">Sistema Operativo</p>
            <p className="text-xs text-natural-stone mt-1">
              No hay alertas críticas en este momento. La conexión con Azure SQL está estable.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
