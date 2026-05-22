import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ReactNode } from "react";

export function TopBar({ title, back = "/", right }: { title: string; back?: string; right?: ReactNode }) {
  return (
    <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/95 px-3 py-3 backdrop-blur">
      <Link to={back} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted">
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="flex-1 truncate text-base font-semibold">{title}</h1>
      {right}
    </div>
  );
}
