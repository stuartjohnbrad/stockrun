/* Distance helpers for the mileage estimate.
 Haversine gives the straight-line distance between two lat/lng points;
 it under-counts road miles, but it is good enough for an estimate
 without a routing API */

const EARTH_RADIUS_KM = 6371
const KM_TO_MILES = 0.621371

/* mileage allowance estimate; check the current HMRC approved rate
 before relying on this figure */
export const MILEAGE_RATE = 0.45

export function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

export function kmToMiles(km) {
  return km * KM_TO_MILES
}

/* the route is start -> each stop in time order -> back to start.
 With no start point (permission denied) it just chains the stops */
export function routeMiles(start, stops) {
  const points = start ? [start, ...stops, start] : stops
  let km = 0
  for (let i = 1; i < points.length; i += 1) {
    km += haversineKm(points[i - 1], points[i])
  }
  return kmToMiles(km)
}

export function mileageAllowance(miles) {
  return miles * MILEAGE_RATE
}

export function formatMiles(miles) {
  return `${miles.toFixed(1)} mi`
}
