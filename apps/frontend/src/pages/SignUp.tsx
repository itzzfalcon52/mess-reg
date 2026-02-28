import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type SignupForm = {
  username: string;
  password: string;
  confirmPassword: string;
};

type ApiError = {
  message?: unknown;
  response?: { data?: { message?: unknown } };
};

function toErrorMessage(err: ApiError): string {
  const msg = err?.response?.data?.message ?? err?.message;

  if (typeof msg === "string") return msg;

  // If backend sends something like { message: { ... } } or message is not a string
  try {
    return msg ? JSON.stringify(msg) : "Signup failed. Please try again.";
  } catch {
    return "Signup failed. Please try again.";
  }
}

export default function Signup() {
  const navigate = useNavigate();
  const { signup, signupLoading, isAuthenticated } = useAuth();

  const [form, setForm] = useState<SignupForm>({
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const validationError = useMemo(() => {
    if (!form.username.trim()) return "Username is required.";
    if (form.username.trim().length < 3) return "Username must be at least 3 characters.";
    if (!form.password) return "Password is required.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) return "Passwords do not match.";
    return null;
  }, [form]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (validationError) {
      setError(validationError);
      return;
    }

    signup(
      { username: form.username.trim(), password: form.password },
      {
        onSuccess: () => navigate("/", { replace: true }),
        onError: (err: ApiError) => setError(toErrorMessage(err)),
      }
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute top-24 right-0 h-[420px] w-[420px] rounded-full bg-fuchsia-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
            {/* Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-300 via-emerald-300 to-fuchsia-300 text-slate-950 font-extrabold">
                MR
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
                <p className="text-sm text-slate-300">Sign up to start booking.</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-200">Username</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                  disabled={signupLoading}
                  autoComplete="username"
                  placeholder="Choose a username"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-indigo-300/50 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-200">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  disabled={signupLoading}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-indigo-300/50 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-200">Confirm password</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  disabled={signupLoading}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-indigo-300/50 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                />
              </div>

              {(error || validationError) && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-100"
                >
                  {error ?? validationError}
                </div>
              )}

              <button
                type="submit"
                disabled={signupLoading || !!validationError}
                className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300 px-4 py-2.5 font-semibold text-slate-950 shadow-lg shadow-black/30 transition active:translate-y-px disabled:opacity-70"
              >
                <span className="absolute inset-0 opacity-0 blur-2xl transition group-hover:opacity-50 bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300" />
                <span className="relative">{signupLoading ? "Creating..." : "Create account"}</span>
              </button>

              <div className="pt-1 text-center text-sm text-slate-300">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-indigo-200 hover:text-indigo-100">
                  Login
                </Link>
              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Tip: use a strong password you don’t reuse elsewhere.
          </p>
        </div>
      </div>
    </div>
  );
}