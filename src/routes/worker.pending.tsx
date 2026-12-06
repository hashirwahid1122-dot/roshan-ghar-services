import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { Clock, CheckCircle2, XCircle, LogOut } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/pending")({
  component: PendingPage,
  head: () => routeMetadata("Worker Verification Status | KaamConnect Pro", "Check the review status of your KaamConnect Pro worker application."),
});

function PendingPage() {
  const worker = useStore((s) => s.worker);
  const navigate = useNavigate();

  if (!worker) { navigate({ to: "/worker/login" }); return null; }
  if (worker.status === "approved") { navigate({ to: "/worker" }); return null; }

  const rejected = worker.status === "rejected";

  return (
    <Shell hideNav>
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <div className={`mb-5 flex h-24 w-24 items-center justify-center rounded-full ${rejected ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-600"}`}>
          {rejected ? <XCircle className="h-12 w-12" /> : <Clock className="h-12 w-12" />}
        </div>
        <h1 className="text-2xl font-bold">{rejected ? "Application rejected" : "Verification in progress"}</h1>
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">
          {rejected
            ? "Your application was not approved. Please contact support for details."
            : "Our team is reviewing your CNIC and profile. You'll be notified within 24 hours. Once approved, you can start accepting jobs."}
        </p>

        <div className="mt-6 w-full max-w-xs rounded-2xl border border-border bg-card p-4 text-left text-sm">
          <Row k="Name" v={worker.name} />
          <Row k="Phone" v={worker.phone} />
          <Row k="CNIC" v={worker.cnic} />
          <Row k="Trade" v={worker.categoryId} />
          <Row k="City" v={`${worker.area}, ${worker.city}`} />
        </div>

        <div className="mt-6 w-full max-w-xs space-y-2">
          {/* Demo helper: simulate admin approval */}
          {!rejected && (
            <Button className="w-full" size="lg" onClick={() => { actions.approveWorker(worker.id); navigate({ to: "/worker" }); }}>
              <CheckCircle2 className="mr-2 h-4 w-4" /> Simulate admin approval
            </Button>
          )}
          <Button variant="outline" className="w-full" onClick={() => { actions.workerLogout(); navigate({ to: "/worker/login" }); }}>
            <LogOut className="mr-2 h-4 w-4" /> Log out
          </Button>
        </div>
      </div>
    </Shell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between border-b border-border py-1.5 last:border-0"><span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span></div>;
}
