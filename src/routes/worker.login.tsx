import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { actions } from "@/lib/store";
import { toast } from "sonner";
import { Wrench, ShieldCheck } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/login")({
  component: WorkerLogin,
  head: () => routeMetadata("Worker Login | KaamConnect Pro", "Sign in to your KaamConnect Pro worker account and manage service requests."),
});

function WorkerLogin() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();

  return (
    <Shell hideNav>
      <div className="brand-gradient h-44 rounded-b-3xl px-5 pt-10 text-white">
        <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest opacity-80">
          <Wrench className="h-3.5 w-3.5" /> KaamConnect Pro
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight">Worker login.<br />More jobs, more income.</h1>
      </div>

      <div className="px-5 pt-8">
        {step === "phone" ? (
          <>
            <h2 className="text-lg font-semibold">Login to your work account</h2>
            <p className="mt-1 text-sm text-muted-foreground">Enter your registered mobile number.</p>
            <div className="mt-5 flex items-center gap-2 rounded-md border border-input bg-background px-3">
              <span className="text-sm font-medium text-muted-foreground">+92</span>
              <Input className="border-0 px-0 shadow-none focus-visible:ring-0" placeholder="3xx xxxxxxx" inputMode="numeric"
                value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
            </div>
            <Button className="mt-6 w-full" size="lg" disabled={phone.length < 10}
              onClick={() => { setStep("otp"); toast.success("OTP sent (demo: 1234)"); }}>
              Send OTP
            </Button>
            <p className="mt-5 text-center text-sm text-muted-foreground">
              New on KaamConnect? <Link to="/worker/signup" className="font-medium text-primary">Register as a worker</Link>
            </p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> Verified worker accounts only
            </p>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold">Enter OTP</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sent to +92 {phone}. <button className="text-primary" onClick={() => setStep("phone")}>Change</button></p>
            <div className="mt-6 flex justify-center">
              <InputOTP maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  {[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} />)}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button className="mt-8 w-full" size="lg" disabled={otp.length < 4}
              onClick={() => {
                if (otp !== "1234") return toast.error("Invalid OTP. Use 1234 for demo.");
                const w = actions.workerLogin(`+92${phone}`);
                if (!w) {
                  toast.error("No worker account found. Please register first.");
                  navigate({ to: "/worker/signup" });
                  return;
                }
                toast.success(`Welcome back, ${w.name.split(" ")[0]}!`);
                navigate({ to: "/worker" });
              }}>
              Verify & Continue
            </Button>
          </>
        )}
      </div>
    </Shell>
  );
}
