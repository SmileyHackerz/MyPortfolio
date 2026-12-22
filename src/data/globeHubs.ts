export interface GlobeHub {
  id: string;
  label: string;
  region: string;
  lat: number;
  lon: number;
  featured?: boolean;
  isOrigin?: boolean;
}

export const DAKAR_ORIGIN: GlobeHub = {
  id: 'dakar',
  label: 'Dakar',
  region: 'Sénégal · Origine',
  lat: 14.7167,
  lon: -17.4677,
  featured: true,
  isOrigin: true,
};

export const GLOBE_HUBS: GlobeHub[] = [
  DAKAR_ORIGIN,
  { id: 'paris', label: 'Paris', region: 'Europe', lat: 48.8566, lon: 2.3522, featured: true },
  { id: 'new-york', label: 'New York', region: 'Amérique du Nord', lat: 40.7128, lon: -74.006, featured: true },
  { id: 'lagos', label: 'Lagos', region: 'Afrique de l’Ouest', lat: 6.5244, lon: 3.3792, featured: true },
  { id: 'tokyo', label: 'Tokyo', region: 'Asie', lat: 35.6762, lon: 139.6503, featured: true },
  { id: 'london', label: 'Londres', region: 'Europe', lat: 51.5072, lon: -0.1276 },
  { id: 'casablanca', label: 'Casablanca', region: 'Afrique du Nord', lat: 33.5731, lon: -7.5898 },
  { id: 'sao-paulo', label: 'São Paulo', region: 'Amérique du Sud', lat: -23.5505, lon: -46.6333 },
  { id: 'montreal', label: 'Montréal', region: 'Amérique du Nord', lat: 45.5017, lon: -73.5673 },
  { id: 'san-francisco', label: 'San Francisco', region: 'Amérique du Nord', lat: 37.7749, lon: -122.4194 },
  { id: 'johannesburg', label: 'Johannesburg', region: 'Afrique Australe', lat: -26.2041, lon: 28.0473 },
  { id: 'cairo', label: 'Le Caire', region: 'Afrique du Nord', lat: 30.0444, lon: 31.2357 },
  { id: 'dubai', label: 'Dubaï', region: 'Moyen-Orient', lat: 25.2048, lon: 55.2708 },
  { id: 'singapore', label: 'Singapour', region: 'Asie', lat: 1.3521, lon: 103.8198 },
];

export const FEATURED_HUBS = GLOBE_HUBS.filter((h) => h.featured);

/** Global backbone links: primary arcs radiate from Dakar + secondary intercontinental trunk lines */
export const GLOBE_ARCS: { from: string; to: string; primary?: boolean }[] = [
  { from: 'dakar', to: 'paris', primary: true },
  { from: 'dakar', to: 'new-york', primary: true },
  { from: 'dakar', to: 'lagos', primary: true },
  { from: 'dakar', to: 'casablanca', primary: true },
  { from: 'dakar', to: 'sao-paulo', primary: true },
  { from: 'dakar', to: 'london', primary: true },
  { from: 'dakar', to: 'montreal', primary: true },
  { from: 'dakar', to: 'dubai', primary: true },
  { from: 'paris', to: 'new-york' },
  { from: 'paris', to: 'tokyo' },
  { from: 'dubai', to: 'singapore' },
  { from: 'singapore', to: 'tokyo' },
  { from: 'new-york', to: 'san-francisco' },
  { from: 'lagos', to: 'johannesburg' },
  { from: 'casablanca', to: 'cairo' },
];
