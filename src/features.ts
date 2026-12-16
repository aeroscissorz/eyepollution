/**
 * Feature flags, read at build time from VITE_FEATURE_* environment variables.
 *
 * UNSLOP: signing the petition runs the 10-second unslop and the browser stays on the
 * clean theme afterwards. Off by default: everyone sees the slop theme, and signing only
 * counts the signature. Turn it on with VITE_FEATURE_UNSLOP=true in .env.
 */
export const features = {
  unslop: import.meta.env.VITE_FEATURE_UNSLOP === 'true',
} as const;
