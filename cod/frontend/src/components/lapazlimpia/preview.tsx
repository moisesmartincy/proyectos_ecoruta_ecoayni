/**
 * Archivo de preview para desarrollo.
 * Este archivo solo se usa durante el desarrollo con `npm run dev`.
 * No se incluye en el build de producción.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RouteMap from './components/RouteMap';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
      refetchOnWindowFocus: false,
    },
  },
});

function Preview() {
  return (
    <div className="min-h-screen bg-neutral-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-lg font-bold text-neutral-800 mb-2">
          GAMLP Route Map
        </h1>
        <p className="text-xs text-neutral-500 mb-6">
          Componente de visualización de rutas de recolección de residuos.
        </p>
        <RouteMap
          apiUrl="http://localhost:5000"
          onRouteSelect={(ruta) => {
            console.log('Ruta seleccionada:', ruta);
          }}
        />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Preview />
    </QueryClientProvider>
  </StrictMode>
);
