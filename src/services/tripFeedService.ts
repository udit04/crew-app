import tripsData from '@/data/trips.json';
import { TRIP_FEED_LOAD_DELAY_MS } from '@/constants/app';
import type { TripBundle } from '@/types/trip';
import { delay } from '@/utils/delay';

const trips = tripsData as TripBundle[];

export async function fetchTrips(): Promise<TripBundle[]> {
  await delay(TRIP_FEED_LOAD_DELAY_MS);
  return trips;
}
