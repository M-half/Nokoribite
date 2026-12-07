"use client";

import { useState } from "react";
import { MapPin, Navigation, LocateFixed, ExternalLink, Loader2 } from "lucide-react";

export interface MitraLocationMapProps {
  storeName: string;
  storeAddress: string;
  latitude?: number;
  longitude?: number;
}

const DEFAULT_LAT = -6.2087634;
const DEFAULT_LNG = 106.8229863;

function calculateHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistanceLabel(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m darimu`;
  }
  return `${km.toFixed(1)} km darimu`;
}

export function MitraLocationMap({
  storeName,
  storeAddress,
  latitude,
  longitude,
}: MitraLocationMapProps) {
  const lat = typeof latitude === "number" && !Number.isNaN(latitude) ? latitude : DEFAULT_LAT;
  const lng = typeof longitude === "number" && !Number.isNaN(longitude) ? longitude : DEFAULT_LNG;

  const [distanceLabel, setDistanceLabel] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleCheckMyDistance = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("Browser tidak mendukung deteksi lokasi.");
      return;
    }

    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = calculateHaversineKm(
          pos.coords.latitude,
          pos.coords.longitude,
          lat,
          lng
        );
        setDistanceLabel(formatDistanceLabel(km));
        setLocating(false);
      },
      () => {
        setGeoError("Izin lokasi ditolak atau tidak tersedia.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  const googleMapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="p-4 rounded-none bg-neutral-2 border border-neutral-4 space-y-3 mt-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-bold text-neutral-12 text-xs flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-dark-green-6 shrink-0" />
          <span>Lokasi Gerai Mitra</span>
        </span>

        {distanceLabel ? (
          <span className="text-xs font-mono font-semibold text-dark-green-6 bg-white px-2.5 py-0.5 rounded-none border border-neutral-4">
            {distanceLabel}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleCheckMyDistance}
            disabled={locating}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-dark-green-6 bg-white hover:bg-neutral-1 px-2.5 py-1 rounded-none border border-neutral-4 transition cursor-pointer disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <LocateFixed className="w-3 h-3" />
            )}
            <span>{locating ? "Mendeteksi..." : "Cek Jarak Saya"}</span>
          </button>
        )}
      </div>

      <p className="text-neutral-8 text-xs leading-relaxed">
        <strong className="text-neutral-12">{storeName}</strong> — {storeAddress}
      </p>

      {geoError && (
        <p className="text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-none border border-amber-200">
          {geoError}
        </p>
      )}

      {/* Interactive Google Maps Embed */}
      <div className="w-full h-48 rounded-none overflow-hidden border border-neutral-4 bg-white">
        <iframe
          title={`Google Maps ${storeName}`}
          src={googleMapsEmbedUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* Action Links */}
      <div className="flex items-center justify-end gap-3 pt-1 flex-wrap">
        <a
          href={googleMapsDirUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-dark-green-6 hover:underline"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Petunjuk Arah (Google Maps) →</span>
        </a>
      </div>
    </div>
  );
}
