import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron/simple';

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const isElectronMode = process.env.ELECTRON_MODE === 'true';

  const plugins: any[] = [react()];

  // Only add Electron plugin when explicitly in Electron mode
  if (isElectronMode) {
    plugins.push(
      electron({
        main: {
          entry: 'electron-main.cjs',
        },
        preload: {
          input: 'electron-preload.cjs',
        },
        renderer: {},
      })
    );
  }

  return {
    server: {
      port: 3000,
      strictPort: true, // Fail if port 3000 is unavailable
      host: '0.0.0.0',
    },
    plugins,
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
