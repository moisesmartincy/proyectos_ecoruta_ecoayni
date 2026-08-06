import tailwindcss from '@tailwindcss/vite';
import dts from 'vite-plugin-dts';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  plugins: [
    tailwindcss(),
    dts({
      include: ['src'],
      rollupTypes: true,
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'GamlpRouteMap',
      formats: ['es', 'umd'],
      fileName: 'gamlp-route-map',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
        },
      },
    },
    cssCodeSplit: false,
  },
});
