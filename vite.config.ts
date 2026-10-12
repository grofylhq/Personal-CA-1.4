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
      // Explicitly define process.env vars to ensure they get replaced during build
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
      'process.env.OPENROUTER_API_KEY': JSON.stringify(env.OPENROUTER_API_KEY || env.VITE_OPENROUTER_API_KEY || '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'),
      'process.env.VITE_OPENROUTER_API_KEY': JSON.stringify(env.VITE_OPENROUTER_API_KEY || env.OPENROUTER_API_KEY || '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')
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
      rollupOptions: {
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