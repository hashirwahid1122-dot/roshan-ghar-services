import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Input } from "@/components/ui/input";
import { categories, providers } from "@/lib/data";
import { Search, Star } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

type Params = { q?: string };

export const Route = createFileRoute("/search")({
  component: SearchPage,
  validateSearch: (s: Record<string, unknown>): Params => ({ q: typeof s.q === "string" ? s.q : undefined }),
  head: () => routeMetadata("Search Home Services | KaamConnect", "Search for home service categories and professionals available through KaamConnect."),
});

function SearchPage() {
  const { q: initialQ } = Route.useSearch();
  const [q, setQ] = useState(initialQ ?? "");
  const term = q.trim().toLowerCase();
  const filteredCats = categories.filter((c) => !term || c.name.toLowerCase().includes(term) || c.urdu.includes(term));
  const filteredProviders = term ? providers.filter((p) => p.name.toLowerCase().includes(term)) : [];

  return (
    <Shell>
      <TopBar title="Search services" />
      <div className="px-4 pt-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you need fixed?" className="pl-9 h-12 rounded-full" />
        </div>

        <h2 className="mt-6 mb-3 text-sm font-semibold text-muted-foreground">Categories</h2>
        <div className="grid grid-cols-2 gap-3">
          {filteredCats.map((c) => (
            <Link key={c.id} to="/services/$category" params={{ category: c.id }} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${c.color}1a` }}>
                <c.icon className="h-5 w-5" style={{ color: c.color }} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{c.name}</p>
                <p className="text-[11px] text-muted-foreground">From Rs {c.basePrice}</p>
              </div>
            </Link>
          ))}
        </div>

        {filteredProviders.length > 0 && (
          <>
            <h2 className="mt-6 mb-3 text-sm font-semibold text-muted-foreground">Professionals</h2>
            <div className="space-y-2">
              {filteredProviders.map((p) => (
                <Link key={p.id} to="/provider/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {p.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.area}</p>
                  </div>
                  <p className="flex items-center gap-0.5 text-xs font-semibold"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{p.rating}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
