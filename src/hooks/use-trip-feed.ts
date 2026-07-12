import { useCallback, useEffect, useState } from 'react';

import { fetchTrips } from '@/services/tripFeedService';
import type { TripBundle, TripFeedStatus } from '@/types/trip';

type TripFeedState = {
  trips: TripBundle[];
  status: TripFeedStatus;
  error: string | null;
  reload: () => void;
};

export function useTripFeed(): TripFeedState {
  const [trips, setTrips] = useState<TripBundle[]>([]);
  const [status, setStatus] = useState<TripFeedStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');
      setError(null);
      try {
        const data = await fetchTrips();
        if (!cancelled) {
          setTrips(data);
          setStatus('success');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load trips');
          setStatus('error');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  return { trips, status, error, reload };
}
