import type { Place, PlanProgressKey, PlanSource, RoutePackage, TripDay, TripStop } from '../types';

export type ResolvedRoutePackage = Readonly<{
  routePackage: RoutePackage;
  places: Place[];
  coverPlace: Place | null;
  estimatedMinutes: number;
}>;

export type MapRegion = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

const DAY_START_MINUTES = 9 * 60 + 30;

export function distanceKm(a: Place, b: Place) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(b.latitude - a.latitude);
  const longitudeDelta = toRadians(b.longitude - a.longitude);
  const latitudeA = toRadians(a.latitude);
  const latitudeB = toRadians(b.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeA) * Math.cos(latitudeB) * Math.sin(longitudeDelta / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function estimateTravelMinutes(a: Place, b: Place) {
  const estimated = Math.round((distanceKm(a, b) * 4) / 5) * 5;
  return Math.max(15, Math.min(75, estimated));
}

function routeDistance(places: Place[]) {
  return places.slice(1).reduce((total, place, index) => total + distanceKm(places[index]!, place), 0);
}

function nearestNeighborRoute(places: Place[], startIndex: number) {
  const remaining = places.filter((_, index) => index !== startIndex);
  const route = [places[startIndex]!];

  while (remaining.length > 0) {
    const current = route[route.length - 1]!;
    remaining.sort(
      (a, b) => distanceKm(current, a) - distanceKm(current, b) || a.name.localeCompare(b.name, 'tr'),
    );
    route.push(remaining.shift()!);
  }

  return route;
}

function improveRoute(places: Place[]) {
  let route = places;
  let bestDistance = routeDistance(route);
  let improved = true;

  while (improved) {
    improved = false;
    for (let start = 0; start < route.length - 1; start += 1) {
      for (let end = start + 1; end < route.length; end += 1) {
        const candidate = [
          ...route.slice(0, start),
          ...route.slice(start, end + 1).reverse(),
          ...route.slice(end + 1),
        ];
        const candidateDistance = routeDistance(candidate);
        if (candidateDistance + 0.001 < bestDistance) {
          route = candidate;
          bestDistance = candidateDistance;
          improved = true;
        }
      }
    }
  }

  return route;
}

export function orderPlacesForRoute(places: Place[]) {
  if (places.length < 2) return [...places];

  let bestRoute = improveRoute(nearestNeighborRoute(places, 0));
  let bestDistance = routeDistance(bestRoute);

  for (let startIndex = 1; startIndex < places.length; startIndex += 1) {
    const candidate = improveRoute(nearestNeighborRoute(places, startIndex));
    const candidateDistance = routeDistance(candidate);
    if (candidateDistance + 0.001 < bestDistance) {
      bestRoute = candidate;
      bestDistance = candidateDistance;
    }
  }

  return bestRoute;
}

function segmentDuration(places: Place[], start: number, end: number) {
  let duration = 0;
  for (let index = start; index < end; index += 1) {
    duration += places[index]!.durationMinutes;
    if (index + 1 < end) duration += estimateTravelMinutes(places[index]!, places[index + 1]!);
  }
  return duration;
}

function splitRouteIntoDays(places: Place[], dayCount: number) {
  if (places.length === 0) return Array.from({ length: dayCount }, () => [] as Place[]);

  const activeDayCount = Math.min(dayCount, places.length);
  const targetDuration = segmentDuration(places, 0, places.length) / activeDayCount;
  const costs = Array.from({ length: activeDayCount + 1 }, () =>
    Array<number>(places.length + 1).fill(Number.POSITIVE_INFINITY),
  );
  const cuts = Array.from({ length: activeDayCount + 1 }, () => Array<number>(places.length + 1).fill(-1));
  costs[0]![0] = 0;

  for (let day = 1; day <= activeDayCount; day += 1) {
    for (let end = day; end <= places.length; end += 1) {
      for (let start = day - 1; start < end; start += 1) {
        const duration = segmentDuration(places, start, end);
        const cost = costs[day - 1]![start]! + (duration - targetDuration) ** 2;
        if (cost < costs[day]![end]!) {
          costs[day]![end] = cost;
          cuts[day]![end] = start;
        }
      }
    }
  }

  const days: Place[][] = [];
  let end = places.length;
  for (let day = activeDayCount; day > 0; day -= 1) {
    const start = cuts[day]![end]!;
    days.unshift(places.slice(start, end));
    end = start;
  }

  while (days.length < dayCount) days.push([]);
  return days;
}

function formatTime(minutes: number) {
  const normalized = minutes % (24 * 60);
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return minutes >= 24 * 60 ? `${value} (+1 gün)` : value;
}

function minutesFromTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return DAY_START_MINUTES;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours > 23 || minutes > 59) {
    return DAY_START_MINUTES;
  }
  return hours * 60 + minutes;
}

function schedulePlaces(places: Place[], startMinutes = DAY_START_MINUTES): TripStop[] {
  let currentTime = startMinutes;
  return places.map((place, index) => {
    const stop = { place, time: formatTime(currentTime) };
    const nextPlace = places[index + 1];
    if (nextPlace) currentTime += place.durationMinutes + estimateTravelMinutes(place, nextPlace);
    return stop;
  });
}

export function buildPlan(places: Place[], requestedDayCount: number): TripDay[] {
  const dayCount = Math.max(1, Math.min(requestedDayCount, 3));
  const orderedPlaces = orderPlacesForRoute(places);
  return splitRouteIntoDays(orderedPlaces, dayCount).map((dayPlaces, index) => ({
    day: index + 1,
    title: `${index + 1}. Gün Rotası`,
    stops: schedulePlaces(dayPlaces),
  }));
}

export function buildPackagePlan(places: Place[], recommendedStartTime: string): TripDay[] {
  return [{
    day: 1,
    title: '1. Gün Rotası',
    stops: schedulePlaces([...places], minutesFromTime(recommendedStartTime)),
  }];
}

export function getEstimatedRouteMinutes(places: readonly Place[]) {
  return places.reduce((total, place, index) => {
    const nextPlace = places[index + 1];
    return total + place.durationMinutes + (nextPlace ? estimateTravelMinutes(place, nextPlace) : 0);
  }, 0);
}

export function getEstimatedDayMinutes(stops: TripStop[]) {
  return getEstimatedRouteMinutes(stops.map((stop) => stop.place));
}

export function formatRouteDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} dk`;
  if (minutes === 0) return `${hours} sa`;
  return `${hours} sa ${minutes} dk`;
}

export function resolvePlacesByIds(
  placeIds: readonly string[],
  allPlaces: readonly Place[],
  sourceLabel = 'rota',
) {
  const placeById = new Map(allPlaces.map((place) => [place.id, place]));
  const missingIds: string[] = [];
  const resolvedPlaces = placeIds.flatMap((placeId) => {
    const place = placeById.get(placeId);
    if (!place) {
      missingIds.push(placeId);
      return [];
    }
    return [place];
  });

  if (__DEV__ && missingIds.length > 0) {
    console.warn(`[${sourceLabel}] Bulunamayan mekân kimlikleri filtrelendi: ${missingIds.join(', ')}`);
  }

  return resolvedPlaces;
}

export function resolveRoutePackages(
  routePackages: readonly RoutePackage[],
  allPlaces: readonly Place[],
): ResolvedRoutePackage[] {
  const placeById = new Map(allPlaces.map((place) => [place.id, place]));
  return routePackages.map((routePackage) => {
    const places = resolvePlacesByIds(routePackage.placeIds, allPlaces, `Paket: ${routePackage.id}`);
    const requestedCover = placeById.get(routePackage.coverPlaceId);
    if (__DEV__ && !requestedCover) {
      console.warn(`[Paket: ${routePackage.id}] Kapak mekânı bulunamadı: ${routePackage.coverPlaceId}`);
    }

    return {
      routePackage,
      places,
      coverPlace: requestedCover ?? places[0] ?? null,
      estimatedMinutes: getEstimatedRouteMinutes(places),
    };
  });
}

export function getPlanProgressKey(planSource: PlanSource): PlanProgressKey {
  return planSource.type === 'custom' ? 'custom' : `package:${planSource.packageId}`;
}

export function getMapRegion(places: Place[]): MapRegion {
  if (places.length === 0) {
    return { latitude: 41.015, longitude: 28.98, latitudeDelta: 0.18, longitudeDelta: 0.18 };
  }

  const latitudes = places.map((place) => place.latitude);
  const longitudes = places.map((place) => place.longitude);
  const minimumLatitude = Math.min(...latitudes);
  const maximumLatitude = Math.max(...latitudes);
  const minimumLongitude = Math.min(...longitudes);
  const maximumLongitude = Math.max(...longitudes);

  return {
    latitude: (minimumLatitude + maximumLatitude) / 2,
    longitude: (minimumLongitude + maximumLongitude) / 2,
    latitudeDelta: Math.max(0.025, (maximumLatitude - minimumLatitude) * 1.55),
    longitudeDelta: Math.max(0.025, (maximumLongitude - minimumLongitude) * 1.55),
  };
}
