import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { getCategory, getProvider } from "@/lib/data";
import { findWorkerProvider, useStore } from "@/lib/store";
import { Star, ShieldCheck, MapPin, Briefcase, Calendar, Phone, MessageCircle } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/provider/$id")({
  component: ProviderPage,
  head: () => routeMetadata("Home Service Professional | KaamConnect", "View a professional profile, service area, and booking availability on KaamConnect."),
});

function ProviderPage() {
  const { id } = useParams({ from: "/provider/$id" });
  const workers = useStore((s) => s.workers);
  const p = getProvider(id) ?? findWorkerProvider(workers, id);
  const navigate = useNavigate();
  if (!p) return <Shell><TopBar title="Not found" /></Shell>;
  const cat = getCategory(p.categoryId)!;

  return (
    <Shell hideNav>
      <TopBar title="Professional" back={`/services/${p.categoryId}`} />
      <div className="px-4 pt-4 pb-32">
        <div className="rounded-3xl border border-border bg-card p-5 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
            {p.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-lg font-semibold">
            {p.name} {p.verified && <ShieldCheck className="h-4 w-4 text-primary" />}
          </p>
          <p className="text-xs text-muted-foreground">{cat.name} · {p.experience} years experience</p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-secondary p-3 text-xs">
            <Stat label="Rating" value={<><Star className="mr-0.5 inline h-3 w-3 fill-amber-500 text-amber-500" />{p.rating}</>} />
            <Stat label="Jobs" value={p.jobs} />
            <Stat label="From" value={`Rs ${p.priceFrom}`} />
          </div>
        </div>

        <Section title="About">
          <p className="text-sm text-muted-foreground">{p.bio}</p>
        </Section>

        <Section title="Service area">
          <p className="flex items-center gap-1.5 text-sm"><MapPin className="h-4 w-4 text-primary" />{p.area}</p>
        </Section>

        <Section title="Skills">
          <div className="flex flex-wrap gap-2">
            {[cat.name, "Diagnostics", "Same-day", "Warranty"].map((s) => (
              <span key={s} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{s}</span>
            ))}
          </div>
        </Section>

        <Section title="Recent reviews">
          {[
            { n: "Ayesha K.", r: 5, t: "Came on time, fixed it in 20 minutes. Very professional." },
            { n: "Hassan R.", r: 4, t: "Good work. Reasonable pricing." },
          ].map((rv, i) => (
            <div key={i} className="mb-2 rounded-2xl border border-border p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{rv.n}</p>
                <p className="flex items-center gap-0.5 text-xs"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{rv.r}.0</p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{rv.t}</p>
            </div>
          ))}
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 p-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <button className="flex h-12 w-12 items-center justify-center rounded-full border border-border"><Phone className="h-5 w-5" /></button>
          <Link to="/chat/$orderId" params={{ orderId: p.id }} className="flex h-12 w-12 items-center justify-center rounded-full border border-border"><MessageCircle className="h-5 w-5" /></Link>
          <Button size="lg" className="flex-1" onClick={() => navigate({ to: "/book/$providerId", params: { providerId: p.id } })}>
            <Calendar className="h-4 w-4" /> Book Now
          </Button>
        </div>
      </div>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <p className="text-sm font-semibold">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: any }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}
