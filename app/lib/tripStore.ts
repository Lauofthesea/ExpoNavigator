
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Trip = {
  id: string;
  location: string;
  date: string; 
  notes?: string;
  photos?: string[]; 
  favorite?: boolean;
};

let trips: Trip[] = [
  {
    id: String(Date.now() - 1000 * 60 * 60 * 24 * 30),
    location: 'Paris, France',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    notes: 'Walked along the Seine and visited the Louvre.',
    photos: [],
    favorite: true,
  },
  {
    id: String(Date.now() - 1000 * 60 * 60 * 24 * 10),
    location: 'Tokyo, Japan',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    notes: 'Amazing food and neon streets.',
    photos: [],
    favorite: false,
  },
];

const STORAGE_KEY = 'traveljournal_trips_v1';
let listeners: Array<() => void> = [];

export function subscribe(fn: () => void) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((f) => f !== fn);
  };
}

function notify() {
  listeners.forEach((f) => {
    try {
      f();
    } catch (e) {
    }
  });
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.warn('Failed to persist trips', e);
  }
}

(async function load() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Trip[];
      if (Array.isArray(parsed)) {
        trips = parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load trips', e);
  }
  notify();
})();

export function getTrips() {
  return trips.slice();
}

export function addTrip(data: Omit<Trip, 'id'>) {
  const t: Trip = { ...data, id: String(Date.now()) };
  trips = [t, ...trips];
  void persist();
  notify();
  return t;
}

export function deleteTrip(id: string) {
  trips = trips.filter((t) => t.id !== id);
  void persist();
  notify();
}

export function toggleFavorite(id: string) {
  trips = trips.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t));
  void persist();
  notify();
}

export function getTripById(id: string) {
  return trips.find((t) => t.id === id) ?? null;
}

export function updateTrip(id: string, patch: Partial<Omit<Trip, 'id'>>) {
  trips = trips.map((t) => (t.id === id ? { ...t, ...patch } : t));
  void persist();
  notify();
}

export function addPhotoToTrip(id: string, photoUri: string) {
  trips = trips.map((t) =>
    t.id === id ? { ...t, photos: [...(t.photos ?? []), photoUri] } : t
  );
  void persist();
  notify();
}

export function updateNotes(id: string, notes: string) {
  trips = trips.map((t) => (t.id === id ? { ...t, notes } : t));
  void persist();
  notify();
}

export function removePhotoFromTrip(id: string, photoIndex: number) {
  trips = trips.map((t) => {
    if (t.id === id && t.photos) {
      const updatedPhotos = t.photos.filter((_, index) => index !== photoIndex);
      return { ...t, photos: updatedPhotos };
    }
    return t;
  });
  void persist();
  notify();
}