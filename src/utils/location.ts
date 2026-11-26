import { Language } from '../types/hfms';

export interface Coordinates {
  lat: number;
  lng: number;
}

export function calculateDistanceKm(
  a: Coordinates,
  b: Coordinates
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Number((R * c).toFixed(1));
}

export function formatDistanceLabel(km: number, lang: Language = 'en'): string {
  if (km < 1) {
    const meters = Math.round(km * 1000);
    return lang === 'en' ? `${meters} m from you` : `${meters} मि. टाढा`;
  }
  return lang === 'en' ? `${km.toFixed(1)} km from you` : `${km.toFixed(1)} कि.मि. टाढा`;
}
