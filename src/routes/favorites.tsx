import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { providers } from "@/lib/data";
import { Heart, Star } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/favorites")({
  component: Favorites,
  head: () => routeMetadata("Favorite Professionals | KaamConnect", "Return to the home service professionals you saved on KaamConnect."),
});

function Favorites() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  if (!user) { navigate({ to: "/login" }); return null; }
  const favs = providers.filter((p) => user.favorites.includes(p.id));

  return (
    <Shell>
      <TopBar title="Favorite workers" back="/profile" />
      <div className="px-4 pt-3 pb-10">
        {favs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <Heart className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium">No favorites yet</p>
            <p className="text-xs text-muted-foreground">Tap the heart on any worker's profile</p>
          </div>
        ) : (
          <div className="space-y-2">
            {favs.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                  {p.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {p.rating} · {p.area}</p>
                </div>
                <Link to="/provider/$id" params={{ id: p.id }}><Button size="sm">View</Button></Link>
                <button onClick={() => actions.toggleFavorite(p.id)} className="p-2 text-destructive">
                  <Heart className="h-4 w-4 fill-current" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
