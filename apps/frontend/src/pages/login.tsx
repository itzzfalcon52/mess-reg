import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type LoginForm = {
  username: string;
  password: string;
};

export default function Login() {
  const navigate = useNavigate();
  const { login, loginLoading, isAuthenticated } = useAuth();

  const [form, setForm] = useState<LoginForm>({ username: "", password: "" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  function validate(values: LoginForm) {
    if (!values.username.trim()) return "Username is required.";
    if (!values.password) return "Password is required.";
    if (values.password.length < 6) return "Password must be at least 6 characters.";
    return null;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    login(
      { username: form.username.trim(), password: form.password },
      {
        onSuccess: () => navigate("/", { replace: true }),
        onError: (err: unknown) => {
          const defaultMsg = "Login failed. Please check your username and password.";

          const msg = (() => {
            if (typeof err === "string") return err;

            if (err && typeof err === "object") {
              const e = err as {
                message?: unknown;
                response?: { data?: { message?: unknown } };
              };

              const responseMessage = e.response?.data?.message;
              if (typeof responseMessage === "string" && responseMessage.trim()) return responseMessage;

              const message = e.message;
              if (typeof message === "string" && message.trim()) return message;
            }

            return defaultMsg;
          })();

          setError(msg);
        },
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
                <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
                <p className="text-sm text-slate-300">Login to continue.</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-200">Username</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                  disabled={loginLoading}
                  autoComplete="username"
                  placeholder="Enter your username"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-indigo-300/50 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-200">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  disabled={loginLoading}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-indigo-300/50 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-100"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300 px-4 py-2.5 font-semibold text-slate-950 shadow-lg shadow-black/30 transition active:translate-y-px disabled:opacity-70"
              >
                <span className="absolute inset-0 opacity-0 blur-2xl transition group-hover:opacity-50 bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300" />
                <span className="relative">{loginLoading ? "Logging in..." : "Login"}</span>
              </button>

              <div className="pt-1 text-center text-sm text-slate-300">
                Don’t have an account?{" "}
                <Link to="/signup" className="font-semibold text-indigo-200 hover:text-indigo-100">
                  Sign up
                </Link>
              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            By continuing you agree to the app’s terms and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}