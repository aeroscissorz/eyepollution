import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';

export type SignStatus = 'ok' | 'already' | 'capped';

export interface SignResult {
  status: SignStatus;
  count?: number;
}

/** Everything the petition section needs from the backend. Easy to mock in tests. */
export interface PetitionApi {
  fetchCount(): Promise<number>;
  /** Calls back with the latest count whenever anyone signs. Returns an unsubscribe function. */
  subscribe(onCount: (count: number) => void): () => void;
  sign(visitorId: string, fpHash: string): Promise<SignResult>;
}

const STATUSES: readonly SignStatus[] = ['ok', 'already', 'capped'];

export function parseSignResult(data: unknown): SignResult {
  if (!data || typeof data !== 'object') throw new Error('Empty response from sign_petition');
  const { status, count } = data as { status?: unknown; count?: unknown };
  if (typeof status !== 'string' || !STATUSES.includes(status as SignStatus)) {
    throw new Error(`Unexpected sign_petition status: ${String(status)}`);
  }
  return { status: status as SignStatus, count: typeof count === 'number' ? count : undefined };
}

export function createSupabaseApi(client: SupabaseClient): PetitionApi {
  return {
    async fetchCount() {
      const { data, error } = await client.from('petition_stats').select('count').eq('id', 1).single();
      if (error) throw error;
      return Number((data as { count: number }).count) || 0;
    },

    subscribe(onCount) {
      let channel: RealtimeChannel | null = client
        .channel('petition-stats')
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'petition_stats', filter: 'id=eq.1' },
          (payload) => {
            const next = Number((payload.new as { count?: number }).count);
            if (Number.isFinite(next)) onCount(next);
          },
        )
        .subscribe();

      // Catch up after the tab was in the background (sockets can drop while hidden).
      const onVisible = () => {
        if (document.visibilityState === 'visible') this.fetchCount().then(onCount, () => {});
      };
      document.addEventListener('visibilitychange', onVisible);

      return () => {
        document.removeEventListener('visibilitychange', onVisible);
        if (channel) client.removeChannel(channel);
        channel = null;
      };
    },

    async sign(visitorId, fpHash) {
      const { data, error } = await client.rpc('sign_petition', { p_visitor_id: visitorId, p_fp_hash: fpHash });
      if (error) throw error;
      return parseSignResult(data);
    },
  };
}

/** Accepts the project URL with or without a pasted "/rest/v1/" suffix or trailing slash. */
export function normalizeSupabaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '').replace(/\/+$/, '');
}

/**
 * Loads supabase-js on demand so it never blocks the first paint.
 * Returns null when the site was built without Supabase credentials.
 */
export async function loadPetitionApi(): Promise<PetitionApi | null> {
  const rawUrl = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl || !key) {
    if (import.meta.env.DEV) console.warn('[eyepollution] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set; petition counter is offline.');
    return null;
  }
  const url = normalizeSupabaseUrl(rawUrl);
  const { createClient } = await import('@supabase/supabase-js');
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return createSupabaseApi(client);
}
