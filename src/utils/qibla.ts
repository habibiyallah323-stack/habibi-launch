const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

export interface QiblaResult {
  bearingDegrees: number; // 0 to 360 relative to North
  distanceKm: number;
  distanceMiles: number;
  directionCompassText: string;
}

export function calculateQibla(userLat: number, userLng: number): QiblaResult {
  const phi1 = (userLat * Math.PI) / 180;
  const phi2 = (KAABA_LAT * Math.PI) / 180;
  const deltaLambda = ((KAABA_LNG - userLng) * Math.PI) / 180;

  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

  let qiblaRad = Math.atan2(y, x);
  let qiblaDeg = (qiblaRad * 180) / Math.PI;
  qiblaDeg = (qiblaDeg + 360) % 360;

  // Haversine distance
  const R = 6371; // Earth radius in km
  const dLat = phi2 - phi1;
  const dLng = deltaLambda;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);
  const distanceMiles = Math.round(distanceKm * 0.621371);

  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((qiblaDeg % 360) / 22.5) % 16;
  const directionCompassText = directions[index];

  return {
    bearingDegrees: Math.round(qiblaDeg * 10) / 10,
    distanceKm,
    distanceMiles,
    directionCompassText,
  };
}
