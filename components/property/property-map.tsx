"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Leaflet reads `window` when imported, so the maps only ever load in the browser.

const loading = () => <Skeleton className="size-full rounded-none" />;

export const ListingsMap = dynamic(() => import("./leaflet-map").then((m) => m.ListingsMap), {
  ssr: false,
  loading,
});

export const SinglePinMap = dynamic(() => import("./leaflet-map").then((m) => m.SinglePinMap), {
  ssr: false,
  loading,
});

export const LocationPickerMap = dynamic(() => import("./leaflet-map").then((m) => m.LocationPickerMap), {
  ssr: false,
  loading,
});
