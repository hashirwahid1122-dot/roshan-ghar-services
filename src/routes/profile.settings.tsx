import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actions, useStore } from "@/lib/store";
import { Camera } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile/settings")({ component: ProfileSettings });

function ProfileSettings() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [language, setLanguage] = useState<"en" | "ur">(user?.language ?? "en");

  if (!user) {
    return (
      <Shell hideNav>
        <TopBar title="Profile settings" back="/profile" />
        <div className="px-5 pt-10 text-center text-sm text-muted-foreground">Please login to edit your profile.</div>
      </Shell>
    );
  }

  const onPick = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(f);
  };

  const save = () => {
    if (!name.trim()) return toast.error("Name is required");
    actions.updateUser({ name: name.trim(), email: email.trim() || undefined, phone, city, avatar, language });
    toast.success("Profile updated");
    navigate({ to: "/profile" });
  };

  return (
    <Shell hideNav>
      <TopBar title="Profile settings" back="/profile" />
      <div className="px-5 pt-5 pb-24 space-y-5">
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-2xl font-bold text-primary ring-2 ring-primary/20"
          >
            {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : (name || "U").slice(0, 1).toUpperCase()}
            <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Camera className="h-3.5 w-3.5" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
          <p className="mt-2 text-xs text-muted-foreground">Tap to change photo</p>
        </div>

        <div className="space-y-3">
          <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></Field>
          <Field label="Phone"><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx-xxxxxxx" /></Field>
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="City"><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lahore" /></Field>
          <Field label="Language">
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={language === "en" ? "default" : "outline"} onClick={() => setLanguage("en")}>English</Button>
              <Button type="button" variant={language === "ur" ? "default" : "outline"} onClick={() => setLanguage("ur")}>اردو</Button>
            </div>
          </Field>
        </div>

        <Button size="lg" className="w-full" onClick={save}>Save changes</Button>
      </div>
    </Shell>
  );
}

function Field({ label, children }: { label: string; children: any }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
