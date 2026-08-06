import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import GamlpApp from './gamlp/App';

// We need a QueryClient for the GAMLP app since it uses react-query
const queryClient = new QueryClient();

const GamlpModule = ({ token, usuario_id }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, backgroundColor: '#f8fafc', overflow: 'auto', zIndex: 50 }}>
        {/* We use absolute positioning to let the GAMLP dashboard take the full screen, covering the basic unified layout */}
        <button 
          onClick={() => window.location.reload()}
          style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 9999, background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
        >
          Cerrar Sesión GAMLP
        </button>
        <GamlpApp />
      </div>
    </QueryClientProvider>
  );
};

export default GamlpModule;
