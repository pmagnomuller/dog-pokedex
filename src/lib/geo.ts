"use client";

import type { GeoPoint } from "./types";

/**
 * Ask the browser for the user's current position.
 * Resolves to a {@link GeoPoint} on success, or `null` if geolocation is
 * unavailable, denied, or times out — so callers can fail gracefully without
 * ever blocking a dog from being collected.
 */
export function getCurrentLocation(
  options: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 8000,
    maximumAge: 60_000,
  },
): Promise<GeoPoint | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => resolve(null),
      options,
    );
  });
}

/** A link to view a point on a map (OpenStreetMap — no API key required). */
export function mapUrl({ lat, lng }: GeoPoint): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;
}

/** Human-readable coordinates, e.g. "37.7749°N, 122.4194°W". */
export function formatCoords({ lat, lng }: GeoPoint): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${ns}, ${Math.abs(lng).toFixed(4)}°${ew}`;
}
