import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { actions, useStore } from "@/lib/store";
import { getCategory } from "@/lib/data";
import { BadgeCheck, Clock, LogOut, MapPin, Wrench } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/worker/")({ component: WorkerHome });

function WorkerHome() {
  const worker = useStore((s) => s.worker);
  const navigate = useNavigate();

  if (!worker) {
    return (
      <Shell hideNav>
        <div className="px-5 pt-16 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <Wrench className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold">KaamConnect for Workers</h1>
          <p className="mt-1 text-sm text-muted-foreground">Find jobs near you and grow your income.</p>
          <div className="mt-6 space-y-2">
            <Button className="w-full" size="lg" onClick={() => navigate({ to: "/worker/signup" })}>Register as a worker</Button>
            <Button className="w-full" size="lg" variant="outline" onClick={() => navigate({ to: "/worker/login" })}>I already have an account</Button>
          </div>
          <Link to="/" className="mt-6 inline-block text-sm text-muted-foreground">← Back to customer app</Link>
        </div>
      </Shell>
    );
  }

  const cat = getCategory(worker.categoryId);

  return (
    <Shell hideNav>
      <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-xl font-bold">
            {worker.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold">{worker.name}</p>
            <p className="text-xs opacity-90 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {worker.area}, {worker.city}
            </p>
          </div>
          {worker.verified ? (
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[11px]"><BadgeCheck className="h-3 w-3" /> Verified</span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-amber-400/30 px-2 py-1 text-[11px]"><Clock className="h-3 w-3" /> Pending</span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/15 p-3 backdrop-blur">
          <div>
            <p className="text-sm font-medium">{worker.available ? "Available for jobs" : "Offline"}</p>
            <p className="text-[11px] opacity-80">Toggle to receive new bookings</p>
          </div>
          <Switch checked={worker.available}
            onCheckedChange={(v) => { actions.updateWorker({ available: v }); toast.success(v ? "You're online" : "You're offline"); }} />
        </div>
      </header>

      <div className="px-5 pt-5">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Your trade</p>
          <p className="mt-1 text-lg font-semibold">{cat?.name ?? worker.categoryId}</p>
          <p className="text-xs text-muted-foreground">{worker.experience} yrs experience · CNIC {worker.cnic}</p>
        </div>

        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card p-5 text-center">
          <p className="text-sm font-medium">No jobs yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Once verified, nearby bookings will appear here.</p>
        </div>

        <button onClick={() => { actions.workerLogout(); navigate({ to: "/worker/login" }); }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm font-medium text-destructive">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </Shell>
  );
}
