/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_TERMINAL_TRANSPORT?: 'raw' | 'json';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
