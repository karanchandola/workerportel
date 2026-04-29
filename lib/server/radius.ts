import { ALLOWED_RADIUS_KM } from "@/models/constants";

export function parseRadiusKm(value: string | null | undefined) {
  if (!value) return 10;
  const radius = Number(value);
  if (!ALLOWED_RADIUS_KM.includes(radius as (typeof ALLOWED_RADIUS_KM)[number])) {
    return null;
  }
  return radius;
}

export function radiusKmToMeters(km: number) {
  return km * 1000;
}
