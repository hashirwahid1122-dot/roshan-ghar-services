import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { actions, useStore } from "@/lib/store";
import { Camera, Moon, Sun, Globe, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile/settings")({ component: ProfileSettings });

function ProfileSettings() {
  const user = useStore((s) => s.user);
  const theme = useStore((s) => s.theme);
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) { navigate({ to: "/login" }); return null; }

  const [name, setName] = useState(user.name ?? "");
  const [email, setEmail] = useState(user.email ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const [phone, setPhone] = useState(user.phone);
  const [avatar, setAvatar] = useState(user.avatar);

  const pickFile = (f: File) => {
    const r = new FileReader();
    r.onload = () => setAvatar(r.result as string);
    r.readAsDataURL(f);
  };

  const save = () => {
    actions.updateUser({ name, email, city, phone, avatar });
    toast.success("Profile updated");
    navigate({ to: "/profile" });
  };

  const deleteAccount = () => {
    if (!confirm("Delete your account? This cannot be undone.")) return;
    actions.logout();
    toast("Account deleted");
    navigate({ to: "/" });
  };

  return (
    <Shell hideNav>
      <TopBar title="Profile settings" back="/profile" />
      <div className="space-y-5 px-4 pb-24 pt-5">
        <div className="flex flex-col items-center">
          <button onClick={() => fileRef.current?.click()} className="relative">
            {avatar
              ? <img src={avatar} className="h-24 w-24 rounded-full object-cover ring-2 ring-primary/30" alt="" />
              : <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-3xl font-bold text-primary">{(name || "U").slice(0, 1).toUpperCase()}</div>}
            <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <Camera className="h-4 w-4" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) pickFile(f); }} />
          <p className="mt-2 text-xs text-muted-foreground">Tap to change photo</p>
        </div>

        <Card title="Personal info">
          <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></Field>
          <Field label="Phone"><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" /></Field>
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="City"><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lahore" /></Field>
        </Card>

        <Card title="Preferences">
          <Toggle
            icon={theme === "dark" ? Sun : Moon}
            label={theme === "dark" ? "Light mode" : "Dark mode"}
            checked={theme === "dark"}
            onChange={() => actions.toggleTheme()}
          />
          <Toggle
            icon={Globe}
            label={user.language === "ur" ? "Language: اردو" : "Language: English"}
            checked={user.language === "ur"}
            onChange={() => actions.updateUser({ language: user.language === "en" ? "ur" : "en" })}
          />
        </Card>

        <Button size="lg" className="w-full" onClick={save}>Save changes</Button>

        <button onClick={deleteAccount}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card p-3 text-sm font-medium text-destructive">
          <Trash2 className="h-4 w-4" /> Delete account
        </button>
      </div>
    </Shell>
  );
}

function Card({ title, children }: { title: string; children: any }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
function Field({ label, children }: { label: string; children: any }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
function Toggle({ icon: Icon, label, checked, onChange }: any) {
  return (
    <div className="flex items-center gap-3 py-1">
      <Icon className="h-4 w-4 text-primary" />
      <p className="flex-1 text-sm font-medium">{label}</p>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
