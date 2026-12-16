import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '');
  const publicProviderKeys = ['VITE_OPENROUTER_API_KEY', 'NEXT_PUBLIC_OPENROUTER_API_KEY'];
  if (publicProviderKeys.some((name) => env[name]?.trim() || process.env[name]?.trim())) {
    throw new Error('Remove public OpenRouter variables. Use the server-only OPENROUTER_API_KEY.');
  }
  return {
    plugins: [react()],
    server: {
      hmr: false,
      ws: false,
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'three'],
      alias: {
        '@': path.resolve(__dirname, '.'),
        'react': path.resolve(__dirname, 'node_modules/react'),
        'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
        '@vercel/analytics/next': '@vercel/analytics/react',
        '@vercel/speed-insights/next': '@vercel/speed-insights/react',
      }
    },
    esbuild: {
      target: 'esnext'
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'motion/react',
        'lucide-react',
        '@designcodeio/threeui/components/PortalFieldCollection',
        '@designcodeio/threeui/components/NebulaBackground',
        '@designcodeio/threeui/components/FluidFieldBackground',
        '@designcodeio/threeui/components/PlasmaButton',
      ],
      esbuildOptions: {
        target: 'esnext'
      }
    },
    build: {
      target: 'esnext',
      outDir: 'dist',
      sourcemap: false,
      chunkSizeWarningLimit: 2500,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            three: ['three']
          }
        },
        onwarn(warning, defaultHandler) {
          if (
            warning.message?.includes('sRGBEncoding') ||
            warning.message?.includes('LinearEncoding') ||
            (warning.code === 'NON_EXISTENT_EXPORT' && warning.id?.includes('@designcodeio/threeui'))
          ) {
            return;
          }
          defaultHandler(warning);
        }
      }
    }
  };
});