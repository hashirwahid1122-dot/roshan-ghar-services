import { useState } from "react";
import { GoogleMapView, geocodeAddress, reverseGeocode, useGeolocation, type LatLng } from "./GoogleMap";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { MapPin, Crosshair, Search } from "lucide-react";
import { toast } from "sonner";

export function AddressPicker({
  value, onChange, height = 200,
}: {
  value: { address: string; lat?: number; lng?: number };
  onChange: (v: { address: string; lat: number; lng: number }) => void;
  height?: number;
}) {
  const [q, setQ] = useState("");
  const [point, setPoint] = useState<LatLng | null>(value.lat && value.lng ? { lat: value.lat, lng: value.lng } : null);
  const geo = useGeolocation();

  const search = async () => {
    if (!q.trim()) return;
    const p = await geocodeAddress(q);
    if (!p) return toast.error("Address not found");
    setPoint(p);
    onChange({ address: q, lat: p.lat, lng: p.lng });
  };

  const useCurrent = async () => {
    try {
      const p = await geo.get();
      setPoint(p);
      const addr = await reverseGeocode(p);
      onChange({ address: addr ?? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`, lat: p.lat, lng: p.lng });
      toast.success("Location set");
    } catch { toast.error("Could not get location"); }
  };

  const setFromPoint = async (p: LatLng) => {
    setPoint(p);
    const addr = await reverseGeocode(p);
    onChange({ address: addr ?? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`, lat: p.lat, lng: p.lng });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search address or landmark" value={q}
            onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), search())} />
        </div>
        <Button variant="secondary" onClick={search}>Find</Button>
        <Button variant="outline" size="icon" onClick={useCurrent} title="Use current location">
          <Crosshair className="h-4 w-4" />
        </Button>
      </div>
      <GoogleMapView marker={point ?? undefined} height={height} interactive draggableMarker
        onClick={setFromPoint} onMarkerDragEnd={setFromPoint} />
      <p className="text-[11px] text-muted-foreground">Tap the map or drag the pin to fine-tune your location.</p>
      {value.address && (
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 h-3 w-3 text-primary" /> {value.address}
        </p>
      )}
    </div>
  );
}
