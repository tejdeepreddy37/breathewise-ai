export interface CityCorridorConfig {
  origins: readonly string[];
  destinations: readonly string[];
}

const CITY_CORRIDORS: Array<{ match: string; config: CityCorridorConfig }> = [
  {
    match: 'bengaluru',
    config: {
      origins: ['HSR Layout', 'Indiranagar', 'Jayanagar', 'Yelahanka', 'Malleshwaram'],
      destinations: ['Electronic City', 'Koramangala Core', 'Whitefield / ITPL', 'Outer Ring Road', 'Airport Express'],
    },
  },
  {
    match: 'delhi',
    config: {
      origins: ['Dwarka', 'Rohini', 'South Delhi', 'Connaught Place', 'East Delhi / Mayur Vihar'],
      destinations: ['Anand Vihar Hub', 'Central Secretariat', 'Noida / Tech Corridor', 'Gurugram Cyber City', 'IGI Airport Corridor'],
    },
  },
  {
    match: 'mumbai',
    config: {
      origins: ['Bandra / Khar', 'Andheri West', 'Powai', 'Thane West', 'Dadar'],
      destinations: ['BKC Financial District', 'Lower Parel', 'Nariman Point', 'Navi Mumbai / Vashi', 'CSMIA Airport'],
    },
  },
  {
    match: 'hyderabad',
    config: {
      origins: ['Banjara Hills', 'Sanathnagar', 'Kukatpally', 'Secunderabad', 'Madhapur'],
      destinations: ['HITEC City', 'Gachibowli Financial', 'Begumpet', 'Uppal Corridor', 'RGIA Airport'],
    },
  },
  {
    match: 'chennai',
    config: {
      origins: ['Adyar', 'Anna Nagar', 'Velachery', 'T. Nagar', 'Mylapore'],
      destinations: ['OMR IT Corridor', 'Guindy Industrial', 'Central / Parry’s', 'Ambattur', 'Chennai Airport'],
    },
  },
  {
    match: 'kolkata',
    config: {
      origins: ['Ballygunge', 'Park Street', 'Behala', 'Dum Dum', 'Garia'],
      destinations: ['Salt Lake Sector V', 'New Town Action Area', 'Dalhousie / BBD Bagh', 'Howrah Station Hub', 'NSCBI Airport'],
    },
  },
  {
    match: 'pune',
    config: {
      origins: ['Shivajinagar', 'Kothrud', 'Koregaon Park', 'Baner', 'Viman Nagar'],
      destinations: ['Hinjewadi IT Park', 'Magarpatta City', 'Kharadi EON IT', 'Swargate Hub', 'Pune Airport'],
    },
  },
];

const GENERIC_CORRIDORS: CityCorridorConfig = {
  origins: ['Home Locality', 'Residential Zone', 'Old City / Town', 'Suburban Hub', 'Transit Junction'],
  destinations: ['City Center', 'Work / IT Corridor', 'Commercial District', 'Ring Road Bypass', 'Airport / Rail Hub'],
};

export function getCorridorsForCity(cityName: string): CityCorridorConfig {
  const lower = (cityName || '').toLowerCase();
  const found = CITY_CORRIDORS.find((c) => lower.includes(c.match));
  return found ? found.config : GENERIC_CORRIDORS;
}

// Deterministic index-based corridor distances (km) mapped across any city's 5x5 origin/destination grid
const INDEX_DISTANCE_MATRIX_KM: number[][] = [
  [16.8, 5.4, 18.6, 11.2, 41.0],
  [19.5, 7.8, 21.4, 14.6, 34.5],
  [14.2, 6.5, 15.8, 9.8, 38.2],
  [22.4, 12.6, 24.8, 17.5, 31.8],
  [26.0, 16.4, 28.5, 20.2, 27.5],
];

export function getCorridorDistanceKm(
  origin: string,
  destination: string,
  cityName: string = 'Bengaluru'
): number {
  const cfg = getCorridorsForCity(cityName);
  const oIdx = cfg.origins.indexOf(origin);
  const dIdx = cfg.destinations.indexOf(destination);
  if (oIdx >= 0 && dIdx >= 0) {
    return INDEX_DISTANCE_MATRIX_KM[oIdx]?.[dIdx] ?? 16.8;
  }
  return 16.8;
}
