import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Input } from "@/components/ui/input";
import { getProvider } from "@/lib/data";
import { Send, Paperclip, Phone } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/chat/$orderId")({
  component: ChatPage,
  head: () => routeMetadata("Booking Chat | KaamConnect", "Message your home service professional about an active KaamConnect booking."),
});

type Msg = { from: "me" | "pro"; text: string; at: number };

function ChatPage() {
  const { orderId } = useParams({ from: "/chat/$orderId" });
  // orderId may be providerId too (used from provider page); fallback gracefully
  const pid = orderId.startsWith("KC-") ? "electrician-0" : orderId;
  const p = getProvider(pid) ?? getProvider("electrician-0")!;
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "pro", text: `Assalam-o-Alaikum! ${p.name} here. On my way to your address.`, at: Date.now() - 60000 },
    { from: "me", text: "Thanks, please call when you reach the gate.", at: Date.now() - 30000 },
  ]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = () => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text, at: Date.now() }]);
    setText("");
    setTimeout(() => setMsgs((m) => [...m, { from: "pro", text: "Got it, will reach in a few minutes.", at: Date.now() }]), 1200);
  };

  return (
    <Shell hideNav>
      <TopBar title={p.name} back="/orders" right={
        <button className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Phone className="h-4 w-4" /></button>
      } />
      <div className="flex h-[calc(100dvh-110px)] flex-col">
        <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.from === "me" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-secondary"}`}>
                {m.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-background p-2">
          <button className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"><Paperclip className="h-4 w-4" /></button>
          <Input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message..." className="rounded-full" />
          <button onClick={send} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><Send className="h-4 w-4" /></button>
        </div>
      </div>
    </Shell>
  );
}
