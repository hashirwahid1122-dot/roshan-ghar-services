import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { categories } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { AlertTriangle, MapPin, PhoneCall } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/emergency")({
  component: EmergencyPage,
  head: () => routeMetadata("Emergency Home Service | KaamConnect", "Request urgent plumbing, electrical, air conditioning, and home repair help."),
});

const urgent = ["plumber", "electrician", "ac-tech", "geyser"];

function EmergencyPage() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();

  const dispatch = (catId: string) => {
    if (!user) { navigate({ to: "/login" }); return; }
    const cat = categories.find((c) => c.id === catId)!;
    const order = actions.createOrder({
      providerId: `${catId}-0`, categoryId: catId, scheduledAt: "ASAP",
      address: user.city ? `Current location, ${user.city}` : "Current location",
      payment: "cash", total: cat.basePrice + 300, emergency: true,
    });
    toast.success("Emergency request dispatched!");
    navigate({ to: "/track/$orderId", params: { orderId: order.id } });
  };

  return (
    <Shell>
      <TopBar title="Emergency Service" />
      <div className="px-4 pt-4">
        <div className="rounded-3xl bg-destructive/10 p-5 text-destructive">
          <AlertTriangle className="h-7 w-7" />
          <p className="mt-2 text-lg font-bold">Need help right now?</p>
          <p className="mt-1 text-xs opacity-90">We'll dispatch the nearest verified professional in under 30 minutes. Surge fee applies.</p>
          <button className="mt-3 inline-flex items-center gap-2 rounded-full bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground">
            <PhoneCall className="h-3 w-3" /> Call Helpline 0800-KAAM
          </button>
        </div>

        <div className="mt-5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> Using current location · {user?.city ?? "Lahore"}
        </div>

        <h2 className="mt-5 mb-3 text-sm font-semibold">Quick dispatch</h2>
        <div className="space-y-2">
          {urgent.map((id) => {
            const c = categories.find((x) => x.id === id)!;
            return (
              <div key={id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${c.color}1a` }}>
                  <c.icon className="h-5 w-5" style={{ color: c.color }} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">Rs {c.basePrice + 300} · ~20 min</p>
                </div>
                <Button size="sm" variant="destructive" onClick={() => dispatch(id)}>Dispatch</Button>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
