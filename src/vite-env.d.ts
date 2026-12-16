/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** 'true' turns on the unslop after signing (see src/features.ts). */
  readonly VITE_FEATURE_UNSLOP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
