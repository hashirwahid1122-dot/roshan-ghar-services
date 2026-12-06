import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { actions } from "@/lib/store";
import { categories } from "@/lib/data";
import { toast } from "sonner";
import { Wrench, ShieldCheck, Upload, X, ChevronLeft, ChevronRight, Camera, Image as ImageIcon } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/signup")({
  component: WorkerSignup,
  head: () => routeMetadata("Worker Registration | KaamConnect Pro", "Register as a home service professional and submit your KaamConnect Pro worker profile."),
});

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];

const fileToDataUrl = (f: File) => new Promise<string>((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result as string);
  r.onerror = () => rej(r.error);
  r.readAsDataURL(f);
});

function WorkerSignup() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [otp, setOtp] = useState("");

  // step 1: account
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cnic, setCnic] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // step 2: profession
  const [categoryId, setCategoryId] = useState("");
  const [city, setCity] = useState("Lahore");
  const [area, setArea] = useState("");
  const [experience, setExperience] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [availability, setAvailability] = useState("9 AM – 9 PM");
  const [skills, setSkills] = useState("");
  const [bio, setBio] = useState("");

  // step 3: docs
  const [avatar, setAvatar] = useState<string>();
  const [cnicFront, setCnicFront] = useState<string>();
  const [cnicBack, setCnicBack] = useState<string>();
  const [portfolio, setPortfolio] = useState<string[]>([]);

  // step 3b: payout
  const [payoutMethod, setPayoutMethod] = useState<"easypaisa" | "jazzcash" | "bank">("easypaisa");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [bankName, setBankName] = useState("");

  const cnicValid = /^\d{5}-\d{7}-\d$/.test(cnic);
  const step1Valid = name.trim().length >= 3 && phone.length === 10 && cnicValid && password.length >= 6 && (!email || /.+@.+\..+/.test(email));
  const step2Valid = categoryId && city && area.trim().length >= 2 && Number(experience) >= 0 && Number(hourlyRate) > 0;
  const step3Valid = !!avatar && !!cnicFront && !!cnicBack && payoutAccount.trim().length >= 4;

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>, set: (v: string) => void) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 3_000_000) return toast.error("Image too large (max 3 MB)");
    set(await fileToDataUrl(f));
  };
  const addPortfolio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []);
    for (const f of fs) {
      if (f.size > 3_000_000) { toast.error(`${f.name}: too large`); continue; }
      const url = await fileToDataUrl(f);
      setPortfolio((p) => [...p, url].slice(0, 8));
    }
  };

  const submit = () => {
    if (otp !== "1234") return toast.error("Invalid OTP. Use 1234 for demo.");
    actions.workerSignup({
      phone: `+92${phone}`, name: name.trim(), email: email.trim() || undefined,
      cnic, categoryId, city, area: area.trim(),
      experience: Number(experience) || 0,
      bio: bio.trim() || undefined, skills: skills.trim() || undefined,
      avatar, cnicFront, cnicBack, portfolio,
      hourlyRate: Number(hourlyRate),
      availability, emergencyContact: emergencyContact || undefined,
      payout: { method: payoutMethod, account: payoutAccount.trim(), bankName: payoutMethod === "bank" ? bankName : undefined },
    });
    toast.success("Account created! Verification pending.");
    navigate({ to: "/worker/pending" });
  };

  return (
    <Shell hideNav>
      <div className="brand-gradient rounded-b-3xl px-5 pb-6 pt-10 text-white">
        <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest opacity-80">
          <Wrench className="h-3.5 w-3.5" /> KaamConnect Pro
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight">Become a verified worker.</h1>
        <p className="mt-1 text-sm opacity-90">Step {step} of 4</p>
        <div className="mt-3 flex gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-white" : "bg-white/30"}`} />
          ))}
        </div>
      </div>

      <div className="px-5 pb-28 pt-6">
        {step === 1 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Your account</h2>
            <Field label="Full name"><Input placeholder="e.g. Imran Khan" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Mobile number">
              <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
                <span className="text-sm font-medium text-muted-foreground">+92</span>
                <Input className="border-0 px-0 shadow-none focus-visible:ring-0" placeholder="3xx xxxxxxx" inputMode="numeric"
                  value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
              </div>
            </Field>
            <Field label="Email (optional)"><Input type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Password" hint="Min 6 characters"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Field label="CNIC" hint="Format: 12345-1234567-1">
              <Input placeholder="35202-1234567-1" value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} />
              {cnic && !cnicValid && <p className="mt-1 text-[11px] text-destructive">Invalid CNIC format</p>}
            </Field>
            <Field label="Emergency contact (optional)">
              <Input placeholder="+92 3xx xxxxxxx" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Your trade</h2>
            <Field label="Primary service">
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue placeholder="Select trade" /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name} — {c.urdu}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City">
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Experience (yrs)">
                <Input inputMode="numeric" placeholder="3" value={experience}
                  onChange={(e) => setExperience(e.target.value.replace(/\D/g, "").slice(0, 2))} />
              </Field>
            </div>
            <Field label="Area / locality"><Input placeholder="e.g. Johar Town" value={area} onChange={(e) => setArea(e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Hourly rate (Rs)">
                <Input inputMode="numeric" placeholder="500" value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value.replace(/\D/g, "").slice(0, 5))} />
              </Field>
              <Field label="Availability"><Input value={availability} onChange={(e) => setAvailability(e.target.value)} /></Field>
            </div>
            <Field label="Skills (optional)"><Textarea rows={2} placeholder="Wiring, fans, inverter installation…" value={skills} onChange={(e) => setSkills(e.target.value)} /></Field>
            <Field label="About your work (optional)"><Textarea rows={2} placeholder="Specialties, languages…" value={bio} onChange={(e) => setBio(e.target.value)} /></Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Documents & payouts</h2>

            <Uploader label="Profile picture" preview={avatar} onChange={(e) => onFile(e, setAvatar)} icon={Camera} />
            <div className="grid grid-cols-2 gap-3">
              <Uploader label="CNIC front" preview={cnicFront} onChange={(e) => onFile(e, setCnicFront)} />
              <Uploader label="CNIC back" preview={cnicBack} onChange={(e) => onFile(e, setCnicBack)} />
            </div>

            <Field label="Portfolio / previous work (up to 8)">
              <div className="grid grid-cols-4 gap-2">
                {portfolio.map((p, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                    <img src={p} className="h-full w-full object-cover" alt="" />
                    <button onClick={() => setPortfolio((arr) => arr.filter((_, x) => x !== i))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {portfolio.length < 8 && (
                  <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted text-muted-foreground">
                    <Upload className="h-5 w-5" />
                    <input type="file" accept="image/*" multiple className="hidden" onChange={addPortfolio} />
                  </label>
                )}
              </div>
            </Field>

            <div className="space-y-3 rounded-2xl border border-border bg-card p-3">
              <p className="text-sm font-semibold">Payout details</p>
              <Field label="Method">
                <Select value={payoutMethod} onValueChange={(v) => setPayoutMethod(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easypaisa">Easypaisa</SelectItem>
                    <SelectItem value="jazzcash">JazzCash</SelectItem>
                    <SelectItem value="bank">Bank account</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {payoutMethod === "bank" && (
                <Field label="Bank name"><Input value={bankName} onChange={(e) => setBankName(e.target.value)} /></Field>
              )}
              <Field label={payoutMethod === "bank" ? "Account number / IBAN" : "Mobile account number"}>
                <Input value={payoutAccount} onChange={(e) => setPayoutAccount(e.target.value)} />
              </Field>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-lg font-semibold">Verify your number</h2>
            <p className="mt-1 text-sm text-muted-foreground">OTP sent to +92 {phone}. <button className="text-primary" onClick={() => setStep(1)}>Edit details</button></p>
            <div className="mt-6 flex justify-center">
              <InputOTP maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>{[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
              </InputOTP>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">Demo OTP: <span className="font-mono">1234</span></p>
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3" /> CNIC verification required before jobs are assigned
        </p>
        {step === 1 && (
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Already registered? <Link to="/worker/login" className="font-medium text-primary">Worker login</Link>
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[480px] gap-2 border-t border-border bg-background/95 p-3 backdrop-blur">
        {step > 1 && (
          <Button variant="outline" className="flex-1" onClick={() => setStep((s) => (s - 1) as any)}>
            <ChevronLeft className="mr-1 h-4 w-4" /> Back
          </Button>
        )}
        {step < 4 ? (
          <Button className="flex-[2]" size="lg" disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid) || (step === 3 && !step3Valid)}
            onClick={() => { if (step === 3) toast.success("OTP sent (demo: 1234)"); setStep((s) => (s + 1) as any); }}>
            Continue <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button className="flex-[2]" size="lg" disabled={otp.length < 4} onClick={submit}>Create account</Button>
        )}
      </div>
    </Shell>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-foreground">{label}</span>
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </label>
  );
}

function Uploader({ label, preview, onChange, icon: Icon = Upload }: { label: string; preview?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; icon?: any }) {
  const [open, setOpen] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e);
    setOpen(false);
    // reset so picking the same file again still fires change
    e.target.value = "";
  };

  return (
    <div className="block">
      <span className="mb-1.5 block text-xs font-medium">{label}</span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative flex h-28 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-muted"
      >
        {preview ? <img src={preview} className="h-full w-full object-cover" alt="" /> : (
          <div className="flex flex-col items-center text-muted-foreground">
            <Icon className="h-5 w-5" />
            <span className="mt-1 text-[11px]">Tap to add</span>
          </div>
        )}
      </button>

      {/* Hidden inputs — one for camera, one for gallery */}
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleChange} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader><DialogTitle className="text-base">Add {label.toLowerCase()}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 hover:bg-muted"
            >
              <Camera className="h-6 w-6 text-primary" />
              <span className="text-xs font-medium">Take photo</span>
            </button>
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 hover:bg-muted"
            >
              <ImageIcon className="h-6 w-6 text-primary" />
              <span className="text-xs font-medium">Choose file</span>
            </button>
          </div>
          {preview && (
            <p className="text-center text-[11px] text-muted-foreground">Picking a new file will replace the current one.</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function formatCnic(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 13);
  if (d.length <= 5) return d;
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
}
