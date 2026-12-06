import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { actions } from "@/lib/store";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/login")({
  component: Login,
  head: () => routeMetadata("Customer Login | KaamConnect", "Sign in to manage your KaamConnect home service bookings and saved details."),
});

function Login() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  return (
    <Shell hideNav>
      <div className="brand-gradient h-44 rounded-b-3xl px-5 pt-10 text-white">
        <p className="text-xs uppercase tracking-widest opacity-80">KaamConnect</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight">Welcome.<br />Let's get you fixed up.</h1>
      </div>

      <div className="px-5 pt-8">
        {step === "phone" ? (
          <>
            <h2 className="text-lg font-semibold">Login or Sign up</h2>
            <p className="mt-1 text-sm text-muted-foreground">We'll send an OTP to verify your number.</p>
            <div className="mt-5 space-y-3">
              <Input placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
                <span className="text-sm font-medium text-muted-foreground">+92</span>
                <Input className="border-0 px-0 shadow-none focus-visible:ring-0" placeholder="3xx xxxxxxx" inputMode="numeric"
                  value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
              </div>
            </div>
            <Button
              className="mt-6 w-full"
              size="lg"
              disabled={phone.length < 10}
              onClick={() => { setStep("otp"); toast.success("OTP sent (demo: 1234)"); }}
            >
              Send OTP
            </Button>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> By continuing you agree to our Terms & Privacy
            </p>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              New here? <a href="/signup" className="font-medium text-primary">Create an account</a>
            </p>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Are you a service professional? <a href="/worker/login" className="font-medium text-primary">Worker login</a>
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
            <Button
              className="mt-8 w-full"
              size="lg"
              disabled={otp.length < 4}
              onClick={() => {
                if (otp !== "1234") return toast.error("Invalid OTP. Use 1234 for demo.");
                actions.login(`+92${phone}`, name || undefined);
                toast.success("Logged in!");
                navigate({ to: "/" });
              }}
            >
              Verify & Continue
            </Button>
            <button className="mx-auto mt-4 block text-sm text-primary">Resend OTP</button>
          </>
        )}
      </div>
    </Shell>
  );
}
