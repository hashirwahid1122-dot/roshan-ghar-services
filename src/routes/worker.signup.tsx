import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { actions } from "@/lib/store";
import { categories } from "@/lib/data";
import { toast } from "sonner";
import { Wrench, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/worker/signup")({ component: WorkerSignup });

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];

function WorkerSignup() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cnic, setCnic] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [city, setCity] = useState("Lahore");
  const [area, setArea] = useState("");
  const [experience, setExperience] = useState("");
  const [bio, setBio] = useState("");

  const cnicValid = /^\d{5}-\d{7}-\d$/.test(cnic);
  const formValid = name.trim().length >= 3 && phone.length === 10 && cnicValid && categoryId && city && area.trim().length >= 2 && Number(experience) >= 0;

  return (
    <Shell hideNav>
      <div className="brand-gradient rounded-b-3xl px-5 pb-6 pt-10 text-white">
        <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest opacity-80">
          <Wrench className="h-3.5 w-3.5" /> KaamConnect Pro
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight">Become a verified worker.</h1>
        <p className="mt-1 text-sm opacity-90">Get matched with paying customers near you.</p>
      </div>

      <div className="px-5 pb-10 pt-6">
        {step === "form" ? (
          <>
            <div className="space-y-3">
              <Field label="Full name">
                <Input placeholder="e.g. Imran Khan" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>

              <Field label="Mobile number">
                <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
                  <span className="text-sm font-medium text-muted-foreground">+92</span>
                  <Input className="border-0 px-0 shadow-none focus-visible:ring-0" placeholder="3xx xxxxxxx" inputMode="numeric"
                    value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                </div>
              </Field>

              <Field label="CNIC" hint="Format: 12345-1234567-1">
                <Input placeholder="35202-1234567-1" value={cnic}
                  onChange={(e) => setCnic(formatCnic(e.target.value))} />
                {cnic && !cnicValid && <p className="mt-1 text-[11px] text-destructive">Invalid CNIC format</p>}
              </Field>

              <Field label="Primary service">
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Select your trade" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name} — {c.urdu}</SelectItem>
                    ))}
                  </SelectContent>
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

              <Field label="Area / locality">
                <Input placeholder="e.g. Johar Town" value={area} onChange={(e) => setArea(e.target.value)} />
              </Field>

              <Field label="About your work (optional)">
                <Textarea rows={3} placeholder="Years of experience, specialties, languages…" value={bio} onChange={(e) => setBio(e.target.value)} />
              </Field>
            </div>

            <Button className="mt-6 w-full" size="lg" disabled={!formValid}
              onClick={() => { setStep("otp"); toast.success("OTP sent (demo: 1234)"); }}>
              Continue
            </Button>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Already registered? <Link to="/worker/login" className="font-medium text-primary">Worker login</Link>
            </p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> CNIC verification required before jobs are assigned
            </p>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold">Verify your number</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sent to +92 {phone}. <button className="text-primary" onClick={() => setStep("form")}>Edit details</button></p>
            <div className="mt-6 flex justify-center">
              <InputOTP maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>{[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
              </InputOTP>
            </div>
            <Button className="mt-8 w-full" size="lg" disabled={otp.length < 4}
              onClick={() => {
                if (otp !== "1234") return toast.error("Invalid OTP. Use 1234 for demo.");
                actions.workerSignup({
                  phone: `+92${phone}`, name: name.trim(), cnic, categoryId,
                  city, area: area.trim(), experience: Number(experience) || 0, bio: bio.trim() || undefined,
                });
                toast.success("Account created! Verification pending.");
                navigate({ to: "/worker" });
              }}>
              Verify & Create account
            </Button>
          </>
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

function formatCnic(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 13);
  if (d.length <= 5) return d;
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
}
