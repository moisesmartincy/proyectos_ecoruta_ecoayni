/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  Map, 
  FileText, 
  BarChart3,
  AlertTriangle,
  ChevronRight,
  Menu,
  X,
  Download
} from 'lucide-react';

import Header from './components/Header';
import KPIsGrid from './components/KPIsGrid';
import MapControl from './components/MapControl';
import IncidentsTable from './components/IncidentsTable';
import AnalyticsPanel from './components/AnalyticsPanel';
import SystemAlertsPanel from './components/SystemAlertsPanel';
import ReportGenerator from './components/ReportGenerator';

import { useReportes } from './hooks/useGamlpData';

type Section = 'dashboard' | 'mapa' | 'reportes' | 'analytics' | 'pdf' | 'alertas';

const navigationItems: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Panel Principal', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'mapa', label: 'Mapa Interactivo', icon: <Map className="w-4 h-4" /> },
  { id: 'reportes', label: 'Gestión de Reportes', icon: <FileText className="w-4 h-4" /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'pdf', label: 'Reportes PDF', icon: <Download className="w-4 h-4" /> },
  { id: 'alertas', label: 'Sistema', icon: <AlertTriangle className="w-4 h-4" /> },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { data: reportes = [] } = useReportes();

  const totalCount = reportes.length;
  const abiertosCount = reportes.filter(r => r.id_estado === 1).length;
  const procesoCount = reportes.filter(r => r.id_estado === 2).length;
  const resueltosCount = reportes.filter(r => r.id_estado === 3).length;

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <KPIsGrid />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-2xl border border-natural-stone/10 shadow-sm">
                <h3 className="font-display font-bold text-sm text-natural-dark mb-4 flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-natural-sage" />
                  <span>Resumen Operativo</span>
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-natural-stone/10">
                    <span className="text-natural-stone">Incidencias Totales</span>
                    <span className="font-mono bg-natural-bg px-3 py-1 rounded-full text-natural-dark font-bold">{totalCount}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-natural-stone/10">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <span className="text-natural-stone">Abiertos (Sin Atender)</span>
                    </div>
                    <span className="font-mono bg-rose-50 text-rose-700 px-3 py-1 rounded-full font-bold">{abiertosCount}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-natural-stone/10">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span className="text-natural-stone">En Proceso / Ruta</span>
                    </div>
                    <span className="font-mono bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-bold">{procesoCount}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-natural-stone">Resueltos</span>
                    </div>
                    <span className="font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold">{resueltosCount}</span>
                  </div>
                </div>
              </div>

              <div className="bg-natural-sage/10 border border-natural-sage/20 p-4 rounded-2xl space-y-3">
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-natural-sage flex items-center space-x-2">
                  <span>Guía Rápida</span>
                </h3>
                <ul className="text-xs text-natural-sage space-y-2 leading-relaxed">
                  <li className="flex items-start space-x-2">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Use el <strong>Mapa Interactivo</strong> para visualizar reportes geográficamente.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>En <strong>Gestión de Reportes</strong> puede filtrar y dar seguimiento a incidencias.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Revise <strong>Analytics</strong> para indicadores IEDC, FDEF y tendencias.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Las <strong>Alertas del Sistema</strong> muestran errores críticos de conexión.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );
      case 'mapa':
        return <MapControl />;
      case 'reportes':
        return <IncidentsTable />;
      case 'analytics':
        return <AnalyticsPanel />;
      case 'pdf':
        return <ReportGenerator />;
      case 'alertas':
        return <SystemAlertsPanel />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-dark font-sans flex flex-col selection:bg-natural-sage selection:text-white" id="gamlp-app-container">
      <Header />

      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto flex">
        
        {/* Sidebar de Navegación */}
        <aside 
          id="gamlp-sidebar-nav" 
          className={`${sidebarOpen ? 'w-56' : 'w-14'} transition-all duration-300 bg-white border-r border-natural-stone/10 flex flex-col`}
        >
          <div className="p-3 border-b border-natural-stone/10 flex items-center justify-between">
            {sidebarOpen && (
              <span className="text-[10px] font-mono text-natural-stone uppercase tracking-wider">Navegación</span>
            )}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg hover:bg-natural-bg text-natural-stone transition-colors"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 p-2 space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  activeSection === item.id
                    ? 'bg-natural-sage text-white shadow-sm'
                    : 'text-natural-stone hover:bg-natural-bg hover:text-natural-dark'
                }`}
                title={item.label}
              >
                <span className={activeSection === item.id ? 'text-white' : 'text-natural-sage'}>
                  {item.icon}
                </span>
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {sidebarOpen && (
            <div className="p-3 border-t border-natural-stone/10">
              <div className="bg-natural-bg/50 p-3 rounded-xl space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-natural-dark text-natural-bg rounded-lg">
                    <Building2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-natural-dark uppercase">La Paz Limpia S.A.</p>
                    <p className="text-[8px] text-natural-stone font-mono">CONCESIONARIA</p>
                  </div>
                </div>
                <p className="text-[9px] text-natural-stone leading-relaxed">
                  Supervisión de cumplimiento contractual de limpieza urbana.
                </p>
              </div>
            </div>
          )}
        </aside>

        {/* Contenido Principal */}
        <main className="flex-1 p-6 overflow-y-auto">
          {renderSection()}
        </main>

      </div>
    </div>
  );
}
