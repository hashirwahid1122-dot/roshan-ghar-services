import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { getCategory, getProvider } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { Phone, MessageCircle, MapPin, CheckCircle2, Circle, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleMapView, navigateTo } from "@/components/GoogleMap";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/track/$orderId")({
  component: TrackPage,
  head: () => routeMetadata("Track Your Booking | KaamConnect", "Follow your KaamConnect booking status, service location, and professional updates."),
});

const steps: Array<{ key: any; label: string }> = [
  { key: "pending", label: "Booking received" },
  { key: "accepted", label: "Professional assigned" },
  { key: "on_the_way", label: "On the way" },
  { key: "in_progress", label: "Service in progress" },
  { key: "completed", label: "Completed" },
];
const order: any = { pending: 0, accepted: 1, on_the_way: 2, in_progress: 3, completed: 4, cancelled: -1 };

function TrackPage() {
  const { orderId } = useParams({ from: "/track/$orderId" });
  const o = useStore((s) => s.orders.find((x) => x.id === orderId));
  if (!o) return <Shell><TopBar title="Order not found" /></Shell>;
  const p = getProvider(o.providerId)!;
  const cat = getCategory(o.categoryId)!;
  const currentStep = order[o.status];

  // Worker position simulated 1km north of customer
  const customer = o.lat && o.lng ? { lat: o.lat, lng: o.lng } : null;
  const worker = customer ? { lat: customer.lat + 0.01, lng: customer.lng + 0.005 } : null;

  return (
    <Shell hideNav>
      <TopBar title={`Order ${o.id}`} back="/orders" />

      {customer && worker ? (
        <div className="relative">
          <GoogleMapView route={{ from: worker, to: customer }} height={220} />
          <div className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow">
            ETA {Math.max(5, p.etaMin - 5)}–{p.etaMin} min
          </div>
        </div>
      ) : (
        <div className="relative h-44 bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-950 dark:to-green-900">
          <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">Live map (no location set)</div>
        </div>
      )}

      <div className="px-4 pt-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
            {p.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.name}</p>
            <p className="truncate text-xs text-muted-foreground">{cat.name} · ⭐ {p.rating}</p>
          </div>
          <a href={`tel:${o.customerPhone ?? ""}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-border"><Phone className="h-4 w-4" /></a>
          <Link to="/chat/$orderId" params={{ orderId: o.id }} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="h-4 w-4" /></Link>
        </div>

        {customer && (
          <Button className="mt-3 w-full" onClick={() => navigateTo(customer)}>
            <Navigation className="mr-2 h-4 w-4" /> Open in Google Maps
          </Button>
        )}

        <div className="mt-5 rounded-2xl border border-border bg-card p-4">
          {steps.map((s, i) => {
            const done = i <= currentStep;
            const active = i === currentStep;
            return (
              <div key={s.key} className="flex gap-3">
                <div className="flex flex-col items-center">
                  {done ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground/40" />}
                  {i < steps.length - 1 && <div className={`my-0.5 w-0.5 flex-1 ${done ? "bg-primary" : "bg-border"}`} style={{ minHeight: 24 }} />}
                </div>
                <div className="pb-4">
                  <p className={`text-sm ${active ? "font-semibold" : done ? "" : "text-muted-foreground"}`}>{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-border bg-card p-3 text-sm">
          <MapPin className="mt-0.5 h-4 w-4 text-primary" />
          <p>{o.address}</p>
        </div>

        <div className="mt-3 rounded-2xl border border-border bg-card p-4 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="font-medium capitalize">{o.payment}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Scheduled</span><span className="font-medium">{o.scheduledAt}</span></div>
          <div className="mt-1 flex justify-between border-t border-border pt-1"><span>Total</span><span className="font-semibold">Rs {o.total}</span></div>
        </div>

        {o.status !== "completed" && o.status !== "cancelled" && (
          <div className="mt-4 flex gap-2 pb-6">
            <Button variant="outline" className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "cancelled" })}>Cancel</Button>
            <Button className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "completed" })}>Mark Completed</Button>
          </div>
        )}
        {o.status === "completed" && !o.rating && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">How was your service?</p>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => actions.updateOrder(o.id, { rating: n })} className="text-2xl">⭐</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
