import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@vercel/analytics/next': '@vercel/analytics/react',
        '@vercel/speed-insights/next': '@vercel/speed-insights/react',
      }
    },
    define: {
      // Explicitly define process.env.API_KEY to ensure it gets replaced during build
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    },
    esbuild: {
      target: 'esnext'
    },
    optimizeDeps: {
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