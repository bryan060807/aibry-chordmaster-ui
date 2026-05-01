import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

const LOCAL_API_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const DEFAULT_PUBLIC_API_URL = 'https://api-chordmaster.aibry.shop';

function normalizeApiBaseUrl(value: string | undefined) {
  return typeof value === 'string' ? value.trim() : '';
}

function isLocalApiTarget(value: string) {
  if (!value || value.startsWith('/')) {
    return false;
  }

  try {
    return LOCAL_API_HOSTS.has(new URL(value).hostname.toLowerCase());
  } catch {
    return false;
  }
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const configuredApiUrl = normalizeApiBaseUrl(env.VITE_CHORDMASTER_API_URL);
  const allowLocalApiBuild = env.ALLOW_LOCALHOST_API_BUILD === 'true';

  if (mode !== 'development') {
    if (isLocalApiTarget(configuredApiUrl)) {
      if (!allowLocalApiBuild) {
        throw new Error(
          'VITE_CHORDMASTER_API_URL points to localhost for a non-development build. Use https://api-chordmaster.aibry.shop or /api instead, or set ALLOW_LOCALHOST_API_BUILD=true for intentional same-host Windows testing.',
        );
      }

      console.warn(
        '[ChordMaster] ALLOW_LOCALHOST_API_BUILD=true is set. Building with a localhost API target for same-host Windows testing.',
      );
    }

    if (!configuredApiUrl) {
      console.warn(
        `[ChordMaster] VITE_CHORDMASTER_API_URL is unset for this build. The browser bundle will default to ${DEFAULT_PUBLIC_API_URL}.`,
      );
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // File watching can be disabled to prevent flickering during agent edits.
      host: '0.0.0.0',
      port: 5173,
      strictPort: true,
      allowedHosts: ['localhost', 'windows.local', 'chordmaster.aibry.shop'],
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
