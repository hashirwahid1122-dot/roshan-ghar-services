import { useEffect, useRef, useState } from "react";

declare global {
  interface Window { google: any; __kcMapInit?: () => void; __kcMapLoaded?: Promise<void>; }
}

const BROWSER_KEY = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY as string | undefined;
const TRACKING_ID = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID as string | undefined;

export function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps) return Promise.resolve();
  if (window.__kcMapLoaded) return window.__kcMapLoaded;
  window.__kcMapLoaded = new Promise((resolve, reject) => {
    if (!BROWSER_KEY) { reject(new Error("Google Maps key missing")); return; }
    window.__kcMapInit = () => resolve();
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${BROWSER_KEY}&libraries=places&loading=async&callback=__kcMapInit${TRACKING_ID ? `&channel=${TRACKING_ID}` : ""}`;
    s.async = true; s.defer = true;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return window.__kcMapLoaded;
}

export type LatLng = { lat: number; lng: number };

const DEFAULT_CENTER: LatLng = { lat: 31.5204, lng: 74.3587 }; // Lahore

export function GoogleMapView({
  center, marker, route, height = 220, interactive = false, draggableMarker = false, onClick, onMarkerDragEnd,
}: {
  center?: LatLng;
  marker?: LatLng;
  route?: { from: LatLng; to: LatLng };
  height?: number;
  interactive?: boolean;
  draggableMarker?: boolean;
  onClick?: (p: LatLng) => void;
  onMarkerDragEnd?: (p: LatLng) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    loadGoogleMaps().then(() => {
      if (cancel || !ref.current) return;
      const c = center ?? marker ?? DEFAULT_CENTER;
      mapRef.current = new window.google.maps.Map(ref.current, {
        center: c, zoom: 15, disableDefaultUI: !interactive, gestureHandling: "greedy", clickableIcons: false,
        styles: [{ featureType: "poi", stylers: [{ visibility: "off" }] }],
      });
      if (marker) {
        markerRef.current = new window.google.maps.Marker({
          position: marker, map: mapRef.current, draggable: draggableMarker,
        });
        if (draggableMarker && onMarkerDragEnd) {
          markerRef.current.addListener("dragend", (e: any) => onMarkerDragEnd({ lat: e.latLng.lat(), lng: e.latLng.lng() }));
        }
      }
      if (route) {
        new window.google.maps.Marker({ position: route.from, map: mapRef.current, label: "A" });
        new window.google.maps.Marker({ position: route.to, map: mapRef.current, label: "B" });
        polylineRef.current = new window.google.maps.Polyline({ path: [route.from, route.to], geodesic: true, strokeColor: "#0f9d58", strokeWeight: 4, map: mapRef.current });
        const b = new window.google.maps.LatLngBounds();
        b.extend(route.from); b.extend(route.to); mapRef.current.fitBounds(b, 60);
      }
      if (onClick) {
        mapRef.current.addListener("click", (e: any) => onClick({ lat: e.latLng.lat(), lng: e.latLng.lng() }));
      }
    }).catch((e) => setErr(e.message));
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !marker) return;
    if (markerRef.current) markerRef.current.setPosition(marker);
    else {
      markerRef.current = new window.google.maps.Marker({ position: marker, map: mapRef.current, draggable: draggableMarker });
      if (draggableMarker && onMarkerDragEnd) {
        markerRef.current.addListener("dragend", (e: any) => onMarkerDragEnd({ lat: e.latLng.lat(), lng: e.latLng.lng() }));
      }
    }
    mapRef.current.panTo(marker);
  }, [marker?.lat, marker?.lng]);

  if (err) {
    return <div style={{ height }} className="flex items-center justify-center rounded-2xl bg-muted text-xs text-muted-foreground">Map unavailable</div>;
  }
  return <div ref={ref} style={{ height }} className="w-full overflow-hidden rounded-2xl border border-border bg-muted" />;
}

export function navigateTo(p: LatLng | string) {
  const q = typeof p === "string" ? encodeURIComponent(p) : `${p.lat},${p.lng}`;
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${q}`, "_blank");
}

export async function geocodeAddress(address: string): Promise<LatLng | null> {
  await loadGoogleMaps();
  return new Promise((resolve) => {
    new window.google.maps.Geocoder().geocode({ address }, (res: any[], status: string) => {
      if (status === "OK" && res[0]) {
        const l = res[0].geometry.location;
        resolve({ lat: l.lat(), lng: l.lng() });
      } else resolve(null);
    });
  });
}

export async function reverseGeocode(p: LatLng): Promise<string | null> {
  await loadGoogleMaps();
  return new Promise((resolve) => {
    new window.google.maps.Geocoder().geocode({ location: p }, (res: any[], status: string) => {
      if (status === "OK" && res[0]) resolve(res[0].formatted_address);
      else resolve(null);
    });
  });
}

export function useGeolocation() {
  const [pos, setPos] = useState<LatLng | null>(null);
  const [error, setError] = useState<string | null>(null);
  const get = () => new Promise<LatLng>((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error("Geolocation is not supported on this device")); return; }
    const ok = (g: GeolocationPosition) => {
      const p = { lat: g.coords.latitude, lng: g.coords.longitude };
      setPos(p); resolve(p);
    };
    // Try high-accuracy first (GPS on phones), fall back to low-accuracy (network/wifi)
    // which is far more reliable on mobile browsers when GPS lock is slow.
    navigator.geolocation.getCurrentPosition(
      ok,
      () => navigator.geolocation.getCurrentPosition(
        ok,
        (e) => { setError(e.message); reject(e); },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
      ),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
  return { pos, error, get };
}
