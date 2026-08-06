import React from 'react'
import { Search } from 'lucide-react'
import IncidentCard from './IncidentCard'

export default function Sidebar({
  incidents,
  selectedIncident,
  onSelectIncident,
  filterStatus,
  onFilterChange,
  statusLabels,
  statusColors,
  statusIcons
}) {
  const filters = [
    { value: 'all', label: 'Todos' },
    { value: 'reported', label: 'Reportados' },
    { value: 'review', label: 'En revisión' },
    { value: 'prioritized', label: 'Priorizados' },
    { value: 'attended', label: 'Atendidos' }
  ]

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar incidencia..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map(filter => (
            <button
              key={filter.value}
              onClick={() => onFilterChange(filter.value)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                filterStatus === filter.value
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {incidents.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No hay incidencias</p>
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {incidents.map(incident => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident?.id === incident.id}
                onSelect={onSelectIncident}
                statusLabels={statusLabels}
                statusColors={statusColors}
                statusIcons={statusIcons}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <p className="text-xs text-gray-600">
          <strong>{incidents.length}</strong> incidencia(s) encontrada(s)
        </p>
      </div>
    </div>
  )
}
