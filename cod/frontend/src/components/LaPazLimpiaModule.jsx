import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouteMap } from './lapazlimpia';

const queryClient = new QueryClient();

const LaPazLimpiaModule = ({ token, usuario_id }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, backgroundColor: '#f8fafc', overflow: 'hidden', zIndex: 50 }}>
        <button 
          onClick={() => window.location.reload()}
          style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 9999, background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
        >
          Cerrar Sesión Operativo
        </button>
        <RouteMap 
          apiUrl="http://localhost:5000"
          onRouteSelect={(ruta) => console.log('Ruta seleccionada:', ruta)}
        />
      </div>
    </QueryClientProvider>
  );
};

export default LaPazLimpiaModule;
