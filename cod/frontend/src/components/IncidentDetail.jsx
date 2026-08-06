import React from 'react'
import { X, MapPin, Calendar, User, CheckCircle, AlertCircle, Clock } from 'lucide-react'

export default function IncidentDetail({ incident, onClose }) {
  const statusConfig = {
    reported: { label: 'Reportado', icon: AlertCircle, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    review: { label: 'En revisión', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    prioritized: { label: 'Priorizado', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
    attended: { label: 'Atendido', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' }
  }

  const config = statusConfig[incident.status]
  const StatusIcon = config.icon

  return (
    <div className="absolute bottom-0 right-0 w-96 bg-white border-t border-l border-gray-200 shadow-2xl rounded-tl-lg z-50">
      <div className="p-6 max-h-96 overflow-y-auto">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">{incident.title}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className={`p-3 rounded-lg mb-4 ${config.bg}`}>
          <div className="flex items-center gap-2">
            <StatusIcon size={18} className={config.color} />
            <span className={`font-semibold ${config.color}`}>{config.label}</span>
          </div>
        </div>

        <img
          src={incident.photo}
          alt={incident.title}
          className="w-full h-48 object-cover rounded-lg mb-4"
        />

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-gray-600">UBICACIÓN</p>
              <p className="text-sm text-gray-900">{incident.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar size={18} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-gray-600">FECHA</p>
              <p className="text-sm text-gray-900">
                {new Date(incident.date).toLocaleDateString('es-BO', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>

          {incident.assignedTo && (
            <div className="flex items-start gap-3">
              <User size={18} className="text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-gray-600">ASIGNADO A</p>
                <p className="text-sm text-gray-900">{incident.assignedTo}</p>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">TIPO DE PROBLEMA</p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                {incident.type === 'residuos' ? 'Residuos' :
                 incident.type === 'contaminacion' ? 'Contaminación' :
                 'Escombros'}
              </span>
              <span className={`px-3 py-1 text-xs rounded-full ${
                incident.priority === 'critical' ? 'bg-red-100 text-red-700' :
                incident.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {incident.priority === 'critical' ? 'Crítica' :
                 incident.priority === 'high' ? 'Alta' :
                 'Media'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium text-sm">
            Actualizar estado
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
