import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, MapPin, Bell, Moon, Sun, Sparkles, Clock, ShieldCheck, Star, ChevronRight } from "lucide-react";
import { Shell } from "@/components/Shell";
import { categories, popularServices, promos, providers } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => routeMetadata("KaamConnect | Home Services in Pakistan", "Find trusted electricians, plumbers, cleaners, and other home service professionals in Pakistan."),
});

function Home() {
  const user = useStore((s) => s.user);
  const theme = useStore((s) => s.theme);
  const navigate = useNavigate();
  const topRated = [...providers].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return (
    <Shell>
      {/* Hero */}
      <header className="brand-gradient relative overflow-hidden rounded-b-3xl px-5 pt-5 pb-20 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs/4 opacity-80">Assalam-o-Alaikum 👋</p>
            <p className="text-lg font-semibold">{user?.name ?? "Welcome to KaamConnect"}</p>
            <Link to="/profile" className="mt-1 inline-flex items-center gap-1 text-xs opacity-90">
              <MapPin className="h-3.5 w-3.5" /> {user?.city ?? "Lahore"} · Set location
            </Link>
          </div>
          <div className="flex gap-1.5">
            <button onClick={actions.toggleTheme} className="rounded-full bg-white/15 p-2 backdrop-blur">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="rounded-full bg-white/15 p-2 backdrop-blur"><Bell className="h-4 w-4" /></button>
          </div>
        </div>
        <h1 className="mt-5 text-2xl font-bold leading-tight">
          Trusted home services<br />at your doorstep.
        </h1>
        <button
          onClick={() => navigate({ to: "/search" })}
          className="mt-4 flex w-full items-center gap-3 rounded-full bg-white px-4 py-3.5 text-left text-sm text-muted-foreground shadow-lg shadow-black/10"
        >
          <Search className="h-4 w-4" />
          Search electrician, plumber, AC...
        </button>
      </header>

      <div className="-mt-12 px-4">
        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-card p-3 shadow-sm">
          {[
            { icon: ShieldCheck, label: "Verified", value: "CNIC" },
            { icon: Clock, label: "Avg ETA", value: "30 min" },
            { icon: Star, label: "Rating", value: "4.8" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col items-center text-center">
              <s.icon className="mb-1 h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Categories */}
        <section className="mt-6">
          <SectionTitle title="Services" link="/search" />
          <div className="grid grid-cols-4 gap-3">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} to="/services/$category" params={{ category: c.id }} className="group flex flex-col items-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary transition-transform group-active:scale-95"
                      style={{ background: `${c.color}1a` }}>
                  <c.icon className="h-6 w-6" style={{ color: c.color }} />
                </span>
                <span className="mt-1.5 line-clamp-1 text-[11px] font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Promo */}
        <section className="mt-6">
          <SectionTitle title="Offers for you" />
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {promos.map((p, i) => (
              <div key={p.code} className="min-w-[260px] rounded-2xl p-4 text-white shadow-md"
                   style={{ background: i % 2 === 0 ? "linear-gradient(135deg,#0f9d58,#0b6e3e)" : "linear-gradient(135deg,#0b6e3e,#064e3b)" }}>
                <p className="text-xs uppercase tracking-wider opacity-80">Promo</p>
                <p className="mt-1 text-lg font-semibold leading-snug">{p.label}</p>
                <div className="mt-3 inline-flex rounded-full bg-white/20 px-2.5 py-1 text-xs font-mono">{p.code}</div>
              </div>
            ))}
          </div>
        </section>

        {/* AI recs */}
        <section className="mt-6 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Recommended for you</p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Based on the season & your area, you might need:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {popularServices.map((s) => (
              <Link key={s} to="/search" search={{ q: s }} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium">
                {s}
              </Link>
            ))}
          </div>
        </section>

        {/* Top rated */}
        <section className="mt-6">
          <SectionTitle title="Top rated nearby" />
          <div className="space-y-2.5">
            {topRated.map((p) => (
              <Link key={p.id} to="/provider/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
                  {p.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{categories.find((c) => c.id === p.categoryId)?.name} · {p.area}</p>
                </div>
                <div className="text-right">
                  <p className="flex items-center gap-0.5 text-xs font-semibold"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{p.rating}</p>
                  <p className="text-[11px] text-muted-foreground">Rs {p.priceFrom}+</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}

function SectionTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-semibold">{title}</h2>
      {link && (
        <Link to={link} className="flex items-center text-xs font-medium text-primary">
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
