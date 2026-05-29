import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { getCategory, providersByCategory, workerToProvider } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Star, ShieldCheck, Clock, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/services/$category")({ component: ServicesPage });

function ServicesPage() {
  const { category } = useParams({ from: "/services/$category" });
  const cat = getCategory(category);
  const workers = useStore((s) => s.workers.filter((w) => w.categoryId === category && w.status === "approved"));
  const registered = workers.map(workerToProvider);
  const list = [...registered, ...providersByCategory(category)];
  if (!cat) return <Shell><TopBar title="Not found" /></Shell>;

  return (
    <Shell>
      <TopBar title={cat.name} />
      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: `${cat.color}1a` }}>
              <cat.icon className="h-6 w-6" style={{ color: cat.color }} />
            </span>
            <div>
              <p className="text-base font-semibold">{cat.name} <span className="ms-1 text-xs text-muted-foreground">{cat.urdu}</span></p>
              <p className="text-xs text-muted-foreground">{cat.description}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Starts from <span className="font-semibold text-foreground">Rs {cat.basePrice}</span></p>
        </div>

        <h2 className="mt-6 mb-3 text-sm font-semibold">Available professionals</h2>
        <div className="space-y-2.5">
          {list.map((p) => (
            <Link key={p.id} to="/provider/$id" params={{ id: p.id }} className="block rounded-2xl border border-border bg-card p-3">
              <div className="flex gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-semibold text-primary">
                  {p.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    {p.verified && <ShieldCheck className="h-3.5 w-3.5 text-primary" />}
                    {p.id.startsWith("W-") && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">New</span>}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{p.area} · {p.experience}y exp</p>
                  <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-0.5 font-semibold text-foreground"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{p.rating} <span className="font-normal text-muted-foreground">({p.reviews})</span></span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.etaMin} min</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">Rs {p.priceFrom}+</p>
                  <span className="mt-1 inline-block rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">Book</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
