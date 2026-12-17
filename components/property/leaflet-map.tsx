"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import Link from "next/link";
import { DEFAULT_CENTER } from "@/lib/config";
import { formatPriceCompact, PROPERTY_TYPE_LABELS } from "@/lib/format";
import type { ListingFeedItem } from "@/types";

// Leaflet only — this module touches `window` on import, so it is always
// loaded through next/dynamic with ssr: false (see property-map.tsx).

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function priceIcon(label: string, active: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="transform:translate(-50%,-100%);display:inline-block;white-space:nowrap;padding:4px 10px;border-radius:999px;font:600 12px var(--font-geist-sans),system-ui;box-shadow:0 4px 14px rgba(11,27,30,.25);background:${
      active ? "#ffb547" : "#0f9d74"
    };color:${active ? "#0b1b1e" : "#ffffff"};border:2px solid #fff">${label}</div>`,
    iconSize: [0, 0],
  });
}

const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" style="transform:translate(-50%,-100%)"><path d="M17 0C7.6 0 0 7.4 0 16.6 0 29 17 44 17 44s17-15 17-27.4C34 7.4 26.4 0 17 0z" fill="#0f9d74"/><circle cx="17" cy="16.5" r="6.5" fill="#ffb547"/></svg>`,
  iconSize: [0, 0],
});

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 14);
    else map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 15 });
  }, [map, points]);
  return null;
}

export function ListingsMap({
  listings,
  activeId,
  onSelect,
  className,
}: {
  listings: ListingFeedItem[];
  activeId?: number | null;
  onSelect?: (id: number) => void;
  className?: string;
}) {
  const located = listings.filter((l) => l.latitude != null && l.longitude != null);
  const points = located.map((l) => [Number(l.latitude), Number(l.longitude)] as [number, number]);

  return (
    <MapContainer
      center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
      zoom={12}
      scrollWheelZoom
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <FitBounds points={points} />
      {located.map((l) => (
        <Marker
          key={l.id}
          position={[Number(l.latitude), Number(l.longitude)]}
          icon={priceIcon(formatPriceCompact(l.priceAmount, l.priceCurrency ?? "KES"), l.id === activeId)}
          eventHandlers={{ click: () => onSelect?.(l.id) }}
        >
          <Popup>
            <div className="space-y-1">
              <p className="font-semibold">{l.title}</p>
              <p className="text-xs text-muted-foreground">
                {l.propertyType ? PROPERTY_TYPE_LABELS[l.propertyType] : ""} · {l.neighbourhood}
              </p>
              <Link href={`/properties/${l.id}`} className="text-xs font-medium text-forest-ink underline">
                View property
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export function SinglePinMap({ lat, lng, className }: { lat: number; lng: number; className?: string }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      scrollWheelZoom={false}
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Marker position={[lat, lng]} icon={pinIcon} />
    </MapContainer>
  );
}

function ClickToPick({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [map, lat, lng]);
  return null;
}

export function LocationPickerMap({
  lat,
  lng,
  onPick,
  className,
}: {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
  className?: string;
}) {
  const hasPoint = lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng);
  const center: [number, number] = hasPoint ? [lat!, lng!] : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];
  return (
    <MapContainer center={center} zoom={13} className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <ClickToPick onPick={onPick} />
      {hasPoint && (
        <>
          <Marker position={[lat!, lng!]} icon={pinIcon} />
          <Recenter lat={lat!} lng={lng!} />
        </>
      )}
    </MapContainer>
  );
}
