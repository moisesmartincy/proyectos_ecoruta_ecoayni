import React from 'react'
import { MapPin, Calendar } from 'lucide-react'

export default function IncidentCard({
  incident,
  isSelected,
  onSelect,
  statusLabels,
  statusColors,
  statusIcons
}) {
  const StatusIcon = statusIcons[incident.status]

  return (
    <div
      onClick={() => onSelect(incident)}
      className={`p-4 rounded-lg cursor-pointer transition border-l-4 ${
        isSelected
          ? 'bg-green-50 border-green-500 border shadow-sm'
          : 'bg-white border-gray-200 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-sm text-gray-900 flex-1">{incident.title}</h3>
        {StatusIcon && <StatusIcon size={16} className={statusColors[incident.status]} />}
      </div>

      <div className="space-y-1 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <MapPin size={14} />
          <span>{incident.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={14} />
          <span>{new Date(incident.date).toLocaleDateString('es-BO')}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3">
        <span className={`badge-status text-xs ${
          incident.status === 'reported' ? 'badge-pending' :
          incident.status === 'review' ? 'badge-review' :
          incident.status === 'prioritized' ? 'badge-prioritized' :
          'badge-attended'
        }`}>
          {statusLabels[incident.status]}
        </span>
        {incident.assignedTo && (
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
            {incident.assignedTo}
          </span>
        )}
      </div>
    </div>
  )
}
