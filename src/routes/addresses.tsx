import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { actions, useStore } from "@/lib/store";
import { AddressPicker } from "@/components/AddressPicker";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/addresses")({
  component: Addresses,
  head: () => routeMetadata("Saved Addresses | KaamConnect", "Manage the locations used for KaamConnect home service bookings."),
});

function Addresses() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("Home");
  const [picked, setPicked] = useState<{ address: string; lat?: number; lng?: number }>({ address: "" });

  if (!user) { navigate({ to: "/login" }); return null; }

  const save = () => {
    if (!picked.address || !picked.lat) return toast.error("Pick a location");
    actions.addAddress({ label, line: picked.address, city: user.city ?? "Lahore", lat: picked.lat, lng: picked.lng });
    setAdding(false); setPicked({ address: "" }); setLabel("Home");
    toast.success("Address saved");
  };

  return (
    <Shell>
      <TopBar title="Saved addresses" back="/profile" />
      <div className="px-4 pt-3 pb-10 space-y-3">
        {user.addresses.length === 0 && !adding && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <MapPin className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium">No addresses saved</p>
          </div>
        )}
        {user.addresses.map((a) => (
          <div key={a.id} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3">
            <span className="rounded-lg bg-primary/10 p-2"><MapPin className="h-4 w-4 text-primary" /></span>
            <div className="flex-1">
              <p className="text-sm font-semibold">{a.label}</p>
              <p className="text-xs text-muted-foreground">{a.line}</p>
            </div>
            <button onClick={() => actions.removeAddress(a.id)} className="p-2 text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}

        {adding ? (
          <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium">Label</span>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Home / Office" />
            </label>
            <AddressPicker value={picked} onChange={setPicked} />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setAdding(false)}>Cancel</Button>
              <Button className="flex-1" onClick={save}>Save</Button>
            </div>
          </div>
        ) : (
          <Button className="w-full" onClick={() => setAdding(true)}><Plus className="mr-1 h-4 w-4" /> Add address</Button>
        )}
      </div>
    </Shell>
  );
}
