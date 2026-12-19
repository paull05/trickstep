import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getAuthProviders,
  loginAccount,
  resendVerification,
  verifyEmail,
  verifyTwoFactor,
} from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { LogIn, Mail, Lock, Loader2, ShieldCheck } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import TwoStepNote from "@/components/auth/TwoStepNote";

const OAUTH_ERROR_MESSAGES = {
  invalid_state: "Google sign-in session expired or started on a different host. Please try Continue with Google again.",
  cancelled: "Google sign-in was cancelled.",
  localhost_only: "Google sign-in only works on http://localhost:5173 on the host PC. Use email and password on other devices.",
  email_unverified: "Your Google account email must be verified before signing in.",
  failed: "Google sign-in could not be completed. Please try again.",
  unavailable: "Google sign-in is temporarily unavailable. Please try again.",
};

export default function Login() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(() => {
    const oauthError = searchParams.get("oauthError");
    return oauthError ? (OAUTH_ERROR_MESSAGES[oauthError] || OAUTH_ERROR_MESSAGES.failed) : "";
  });
  const [loading, setLoading] = useState(false);
  const [stepMode, setStepMode] = useState(() => {
    const mfa = searchParams.get("mfa");
    return mfa === "totp" || mfa === "code" ? "2fa" : "";
  });
  const [mfaMethod, setMfaMethod] = useState(() => searchParams.get("mfa") || "code");
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devCode, setDevCode] = useState(() => searchParams.get("code") || "");
  const [googleReady, setGoogleReady] = useState(null);
  const returnTo = safeReturnTo();

  useEffect(() => {
    getAuthProviders()
      .then((res) => setGoogleReady(Boolean(res?.google)))
      .catch(() => setGoogleReady(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginAccount({ email, password });
      if (data?.twoFactorRequired) {
        setStepMode("2fa");
        setMfaMethod(data.mfaMethod || "code");
        setUseRecovery(false);
        setDevCode(data.developmentCode || "");
        if (data.developmentCode) {
          toast({
            title: "Two-step sign-in code",
            description: data.developmentCode,
          });
        }
        return;
      }
      window.location.href = returnTo;
    } catch (err) {
      if (err.code === "EMAIL_NOT_VERIFIED") {
        try {
          const resent = await resendVerification({ email });
          setStepMode("verify_email");
          setDevCode(resent.developmentCode || "");
          if (resent.developmentCode) {
            toast({
              title: "Verification code",
              description: resent.developmentCode,
            });
          }
          return;
        } catch {
          // Keep standard error if resend fails
        }
      }
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const code = useRecovery ? recoveryInput.trim() : otpCode;
    try {
      if (stepMode === "verify_email") {
        await verifyEmail({ email, code });
      } else {
        await verifyTwoFactor({ email, code });
      }
      window.location.href = returnTo;
    } catch (err) {
      setOtpCode("");
      setRecoveryInput("");
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    if (googleReady === false) {
      setError("Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env first.");
      return;
    }
    window.location.href = "/api/auth/google";
  };

  if (stepMode) {
    return (
      <AuthLayout
        icon={ShieldCheck}
        title={stepMode === "verify_email" ? "Verify your email" : "Two-step verification"}
        subtitle={
          stepMode === "verify_email"
            ? `Enter the 6-digit code for ${email}.`
            : mfaMethod === "totp" && !useRecovery
              ? `Enter the 6-digit code from your Authenticator app for ${email}.`
              : useRecovery
                ? `Enter an 8-character backup recovery code for ${email}.`
                : `Enter the 6-digit sign-in code for ${email}.`
        }
        footer={
          <button
            type="button"
            onClick={() => { setStepMode(""); setOtpCode(""); setRecoveryInput(""); setError(""); }}
            className="text-primary font-medium hover:underline"
          >
            Use a different account
          </button>
        }
      >
        {devCode && !useRecovery ? (
          <TwoStepNote className="mb-4">
            Local verification code: <span className="font-mono font-bold text-[#3a2a24]">{devCode}</span>
          </TwoStepNote>
        ) : null}
        {error ? (
          <div className="mb-3 p-3 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        ) : null}
        <form onSubmit={handleVerifyCode} className="space-y-4">
          {useRecovery ? (
            <Input
              value={recoveryInput}
              onChange={(e) => setRecoveryInput(e.target.value.toUpperCase())}
              placeholder="XXXX-XXXX"
              className="h-11 font-mono text-center tracking-widest"
              autoFocus
              required
            />
          ) : (
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
          )}
          <Button
            type="submit"
            className="h-11 w-full rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-base font-bold tracking-tight text-[#fff8f2]"
            disabled={loading || (useRecovery ? recoveryInput.trim().length < 8 : otpCode.length < 6)}
          >
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying…</> : "Verify and sign in"}
          </Button>
          {stepMode === "2fa" ? (
            <button
              type="button"
              onClick={() => { setUseRecovery((v) => !v); setError(""); }}
              className="block w-full text-center text-xs font-medium text-[#7d6656] hover:text-[#d9483a] hover:underline"
            >
              {useRecovery ? "Use 6-digit verification code instead" : "Use a backup recovery code"}
            </button>
          ) : null}
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back, runner"
      subtitle="Sign in to pick up your best times and unlocked levels."
      footer={
        <>
          No runner profile yet?{" "}
          <Link
            to={"/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "")}
            className="text-primary font-medium hover:underline"
          >
            Create a runner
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
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-11"
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-11"
              required
            />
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
              Opening the gate…
            </>
          ) : (
            "Enter Trickstep"
          )}
        </Button>
      </form>

      <TwoStepNote className="mt-3">
        Two-step verification protects every account — admins and players alike.
        Each runner confirms their email with a 6-digit code, and can add an
        Authenticator app + backup recovery codes in Security &amp; MFA.
      </TwoStepNote>
    </AuthLayout>
  );
}
