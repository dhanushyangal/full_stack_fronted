/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CLERK_PUBLISHABLE_KEY: string;
  /** Production / preview: full origin of your API (no trailing slash), e.g. https://api.myapp.com — used by src/lib/api.ts */
  readonly VITE_API_URL?: string;
  /** Dev only: where Vite proxies /api (vite.config.ts). Default http://localhost:3001 */
  readonly VITE_PROXY_TARGET?: string;
  /** Dev only: Vite dev server port. Default 5173 */
  readonly VITE_DEV_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
