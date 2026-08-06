import React from 'react'

export default function LoadingSpinner({ fullscreen = false, message = 'Cargando...' }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className="w-10 h-10 rounded-full border-4 border-eco-200 border-t-eco-600 animate-spin"
        style={{ borderTopColor: '#059669', borderColor: '#a7f3d0' }}
      />
      <p className="text-sm text-natural-stone font-medium">{message}</p>
    </div>
  )

  if (fullscreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-natural-bg z-50">
        {inner}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center py-16">
      {inner}
    </div>
  )
}
