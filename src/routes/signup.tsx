import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { actions } from "@/lib/store";
import { useGeolocation } from "@/components/GoogleMap";
import { toast } from "sonner";
import { ShieldCheck, MapPin } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/signup")({
  component: Signup,
  head: () => routeMetadata("Create a Customer Account | KaamConnect", "Create a KaamConnect account to book and manage home services in Pakistan."),
});

function Signup() {
  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Lahore");
  const [address, setAddress] = useState("");
  const [otp, setOtp] = useState("");
  const geo = useGeolocation();
  const [locating, setLocating] = useState(false);
  const navigate = useNavigate();

  const formValid = name.trim().length >= 2 && phone.length === 10 && password.length >= 6 && (!email || /.+@.+\..+/.test(email));

  const useMyLocation = async () => {
    setLocating(true);
    try { const p = await geo.get(); toast.success(`Location captured (${p.lat.toFixed(3)}, ${p.lng.toFixed(3)})`); }
    catch { toast.error("Couldn't get location"); }
    finally { setLocating(false); }
  };

  const submit = () => {
    if (otp !== "1234") return toast.error("Invalid OTP. Use 1234 for demo.");
    actions.signup({ phone: `+92${phone}`, name: name.trim(), email: email.trim() || undefined, city });
    if (address.trim()) actions.addAddress({ label: "Home", line: address.trim(), city, lat: geo.pos?.lat, lng: geo.pos?.lng });
    if (geo.pos) actions.updateUser({ location: geo.pos });
    toast.success("Welcome to KaamConnect!");
    navigate({ to: "/" });
  };

  return (
    <Shell hideNav>
      <div className="brand-gradient rounded-b-3xl px-5 pb-6 pt-10 text-white">
        <p className="text-xs uppercase tracking-widest opacity-80">KaamConnect</p>
        <h1 className="mt-2 text-2xl font-bold leading-tight">Create your account.</h1>
        <p className="mt-1 text-sm opacity-90">Book trusted home services in seconds.</p>
      </div>

      <div className="px-5 pb-10 pt-6">
        {step === "form" ? (
          <div className="space-y-3">
            <Field label="Full name"><Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Mobile number">
              <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
                <span className="text-sm font-medium text-muted-foreground">+92</span>
                <Input className="border-0 px-0 shadow-none focus-visible:ring-0" placeholder="3xx xxxxxxx" inputMode="numeric"
                  value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
              </div>
            </Field>
            <Field label="Email (optional)"><Input type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Password" hint="Min 6 characters"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Field label="City"><Input value={city} onChange={(e) => setCity(e.target.value)} /></Field>
            <Field label="Address (optional)"><Input placeholder="House, street, area" value={address} onChange={(e) => setAddress(e.target.value)} /></Field>

            <Button variant="outline" className="w-full" onClick={useMyLocation} disabled={locating}>
              <MapPin className="mr-2 h-4 w-4" /> {geo.pos ? "Location captured" : locating ? "Locating…" : "Use my GPS location"}
            </Button>

            <Button className="mt-4 w-full" size="lg" disabled={!formValid}
              onClick={() => { setStep("otp"); toast.success("OTP sent (demo: 1234)"); }}>
              Send OTP
            </Button>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="font-medium text-primary">Login</Link>
            </p>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> By continuing you agree to our Terms & Privacy
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-semibold">Verify your number</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sent to +92 {phone}. <button className="text-primary" onClick={() => setStep("form")}>Edit</button></p>
            <div className="mt-6 flex justify-center">
              <InputOTP maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>{[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
              </InputOTP>
            </div>
            <Button className="mt-8 w-full" size="lg" disabled={otp.length < 4} onClick={submit}>Create account</Button>
          </>
        )}
      </div>
    </Shell>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium">{label}</span>
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </label>
  );
}
