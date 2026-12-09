import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAuthProviders, registerAccount, resendVerification, verifyEmail } from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2, AtSign, ShieldCheck } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import TwoStepNote from "@/components/auth/TwoStepNote";

const MAX_TRIES = 3;

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [tries, setTries] = useState(MAX_TRIES);
  const [developmentCode, setDevelopmentCode] = useState("");
  const [googleReady, setGoogleReady] = useState(null);
  const loginPath = "/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "");

  useEffect(() => {
    getAuthProviders()
      .then((res) => setGoogleReady(Boolean(res?.google)))
      .catch(() => setGoogleReady(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username.trim())) {
      setError("Username must be 3–16 letters, numbers or underscores");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const data = await registerAccount({ email, username: username.trim(), password });
      setDevelopmentCode(data.developmentCode || "");
      setShowOtp(true);
      if (data.developmentCode) {
        toast({
          title: "Development verification code",
          description: data.developmentCode,
        });
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (tries <= 0) return;
    setError("");
    setLoading(true);
    try {
      await verifyEmail({ email, code: otpCode });
      window.location.href = safeReturnTo();
    } catch (err) {
      const left = Math.max(0, tries - 1);
      setTries(left);
      setOtpCode("");
      setError(
        left > 0
          ? `Invalid verification code — ${left} ${left === 1 ? "try" : "tries"} left.`
          : "Too many attempts. Register again to generate a fresh code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setTries(MAX_TRIES);
    setOtpCode("");
    setError("");
    try {
      const data = await resendVerification({ email });
      if (data?.developmentCode) {
        setDevelopmentCode(data.developmentCode);
        toast({
          title: "New verification code",
          description: data.developmentCode,
        });
      }
    } catch (err) {
      setError(err.message || "Could not resend verification code.");
    }
  };

  const handleGoogle = () => {
    if (googleReady === false) {
      setError("Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env first (redirect URI: http://localhost:5173/api/auth/google/callback).");
      return;
    }
    window.location.href = '/api/auth/google';
  };

  if (showOtp) {
    return (
      <AuthLayout
        icon={ShieldCheck}
        title="Two-step verification"
        subtitle={`Step 2 of 2 — enter the 6-digit code we emailed to ${email}.`}
        footer={
          <>
            Already have an account?{" "}
            <Link
              to={loginPath}
              className="text-primary font-medium hover:underline"
            >
              Log in
            </Link>
          </>
        }
      >
        <TwoStepNote className="mb-4">
          Your account is confirmed by this code, so a stolen password alone can't
          open it. You get {MAX_TRIES} tries; resending a code starts them again.
        </TwoStepNote>
        {error && (
          <div className="mb-3 p-3 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <div className="flex justify-center mb-6">
          <InputOTP
            maxLength={6}
            value={otpCode}
            onChange={setOtpCode}
            autoFocus
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button
          className="h-11 w-full rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-base font-bold tracking-tight text-[#fff8f2] shadow-[0_14px_34px_-14px_rgba(255,138,99,0.9)] hover:brightness-105"
          onClick={handleVerify}
          disabled={loading || tries === 0 || otpCode.length < 6}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying…
            </>
          ) : (
            "Verify and start running"
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Didn't receive the code?{" "}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">
            Resend
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your runner"
      subtitle="One account keeps your best times, deaths and cleared levels."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to={loginPath}
            className="text-primary font-medium hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      {googleReady ? (
        <>
          <Button
            type="button"
            variant="outline"
            className="mb-3 h-11 w-full border-[#3a2a24]/12 bg-[#3a2a24]/[0.04] text-sm font-semibold text-foreground hover:bg-[#3a2a24]/[0.08] hover:text-foreground"
            onClick={handleGoogle}
          >
            <GoogleIcon className="mr-2 h-4 w-4" />
            Continue with Google
          </Button>

          <div className="relative mb-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground">or</span>
            </div>
          </div>
        </>
      ) : null}

      {error && (
        <div className="mb-3 p-3 bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="username">Username</Label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="username"
              autoComplete="username"
              autoFocus
              placeholder="pipsrunner"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="pl-10 h-11"
              required
              minLength={3}
              maxLength={16}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            3–16 letters, numbers or underscores
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-11"
              required
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-11"
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">Confirm</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="confirm"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10 h-11"
                required
              />
            </div>
          </div>
        </div>
        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-base font-bold tracking-tight text-[#fff8f2] shadow-[0_14px_34px_-14px_rgba(255,138,99,0.9)] hover:brightness-105"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Suiting up…
            </>
          ) : (
            "Create my runner"
          )}
        </Button>
      </form>

      <TwoStepNote className="mt-3">
        Two-step verification is on for everyone — admins and players alike: a
        6-digit code emailed to you confirms the account before your first run,
        and you can add an authenticator app or phone in Settings.
      </TwoStepNote>
    </AuthLayout>
  );
}