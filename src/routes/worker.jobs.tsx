import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { actions, useStore, type Order } from "@/lib/store";
import { getCategory, getProvider } from "@/lib/data";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MapPin, Phone, MessageCircle, Navigation, CheckCircle2, X, Play } from "lucide-react";
import { navigateTo } from "@/components/GoogleMap";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useWorkerPush } from "@/hooks/useWorkerPush";
import { BookingMediaGallery } from "@/components/BookingMediaGallery";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/jobs")({
  component: WorkerJobs,
  head: () => routeMetadata("Worker Job Requests | KaamConnect Pro", "Review customer requests, issue notes, and attachments on KaamConnect Pro."),
});

function WorkerJobs() {
  const worker = useStore((s) => s.worker);
  const orders = useStore((s) => s.orders);
  const navigate = useNavigate();
  useWorkerPush();
  const [tab, setTab] = useState("available");

  if (!worker || worker.status !== "approved") { navigate({ to: "/worker" }); return null; }

  // Available: pending orders directly assigned to this worker, plus unassigned orders in their category
  const available = orders.filter((o) =>
    (o.status === "pending" || !o.workerId) &&
    o.status !== "cancelled" && o.status !== "completed" &&
    (o.workerId === worker.id || (!o.workerId && o.categoryId === worker.categoryId))
  );
  const mine = orders.filter((o) => o.workerId === worker.id);
  const active = mine.filter((o) => ["accepted", "on_the_way", "in_progress"].includes(o.status));
  const history = mine.filter((o) => ["completed", "cancelled"].includes(o.status));

  return (
    <Shell hideNav>
      <TopBar title="Job management" back="/worker" />
      <div className="px-4 pt-3">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="available">Available ({available.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
            <TabsTrigger value="history">History ({history.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="available" className="mt-3 space-y-2">
            {available.length === 0 ? <Empty msg="No new jobs in your area" /> :
              available.map((o) => <JobCard key={o.id} o={o} mode="offer" workerId={worker.id} />)}
          </TabsContent>
          <TabsContent value="active" className="mt-3 space-y-2">
            {active.length === 0 ? <Empty msg="No active jobs right now" /> :
              active.map((o) => <JobCard key={o.id} o={o} mode="active" workerId={worker.id} />)}
          </TabsContent>
          <TabsContent value="history" className="mt-3 space-y-2">
            {history.length === 0 ? <Empty msg="No past jobs yet" /> :
              history.map((o) => <JobCard key={o.id} o={o} mode="past" workerId={worker.id} />)}
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}

function Empty({ msg }: { msg: string }) {
  return <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">{msg}</div>;
}

function JobCard({ o, mode, workerId }: { o: Order; mode: "offer" | "active" | "past"; workerId: string }) {
  const cat = getCategory(o.categoryId);
  const provider = getProvider(o.providerId);
  const issueDescription = o.issueDescription ?? o.notes;

  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold">{cat?.name} · {o.scheduledAt}</p>
          <p className="text-[11px] text-muted-foreground">{o.id} · Rs {Math.round(o.total * 0.85).toLocaleString()} payout</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${o.status === "completed" ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-700"}`}>
          {o.status.replace(/_/g, " ")}
        </span>
      </div>
      <div className="mt-2 flex items-start gap-1.5 text-xs">
        <MapPin className="mt-0.5 h-3 w-3 text-primary" />
        <p className="flex-1">{o.address}</p>
      </div>
      {o.customerName && (
        <p className="mt-1 text-xs text-muted-foreground">Customer: <span className="font-medium text-foreground">{o.customerName}</span> · {o.customerPhone}</p>
      )}
      {issueDescription && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground italic">"{issueDescription}"</p>}
      <BookingMediaGallery attachments={o.attachments} />

      {mode === "offer" && (
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => { actions.workerRejectOrder(o.id); toast("Job declined"); }}>
            <X className="mr-1 h-4 w-4" /> Reject
          </Button>
          <Button className="flex-1" onClick={() => { actions.workerAcceptOrder(o.id, workerId); toast.success("Job accepted"); }}>
            <CheckCircle2 className="mr-1 h-4 w-4" /> Accept
          </Button>
        </div>
      )}

      {mode === "active" && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-2">
            <a href={`tel:${o.customerPhone ?? ""}`} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-2 text-xs font-medium"><Phone className="h-3.5 w-3.5" /> Call</a>
            <Link to="/chat/$orderId" params={{ orderId: o.id }} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-2 text-xs font-medium"><MessageCircle className="h-3.5 w-3.5" /> Chat</Link>
            <button onClick={() => navigateTo(o.lat && o.lng ? { lat: o.lat, lng: o.lng } : o.address)}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary py-2 text-xs font-medium text-primary-foreground">
              <Navigation className="h-3.5 w-3.5" /> Navigate
            </button>
          </div>
          <div className="flex gap-2">
            {o.status === "accepted" && (
              <Button className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "on_the_way" })}>
                On the way
              </Button>
            )}
            {o.status === "on_the_way" && (
              <Button className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "in_progress" })}>
                <Play className="mr-1 h-4 w-4" /> Start job
              </Button>
            )}
            {o.status === "in_progress" && (
              <Button className="flex-1" onClick={() => { actions.updateOrder(o.id, { status: "completed" }); toast.success(`Rs ${Math.round(o.total * 0.85)} credited`); }}>
                <CheckCircle2 className="mr-1 h-4 w-4" /> Complete
              </Button>
            )}
          </div>
        </div>
      )}

      {mode === "past" && o.rating && (
        <p className="mt-2 text-xs">Rated {o.rating}⭐ {o.review && `· "${o.review}"`}</p>
      )}
    </div>
  );
}
