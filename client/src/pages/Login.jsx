import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { isAuthenticated, login, register, setupRequired } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState(setupRequired ? "register" : "login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(setupRequired ? "register" : "login");
  }, [setupRequired]);

  if (isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || "/"} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      if (mode === "register") {
        await register(form);
        toast.success("Operator account created.");
      } else {
        await login({
          email: form.email,
          password: form.password,
        });
        toast.success("Welcome back.");
      }

      navigate(location.state?.from?.pathname || "/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-aurora px-4 py-10">
      <div className="panel grid w-full max-w-5xl overflow-hidden lg:grid-cols-[1fr_0.95fr]">
        <section className="bg-gradient-to-br from-brand-500/25 via-ink-900 to-ink-950 p-8 lg:p-12">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-300">
            Lahore Dental Outreach
          </span>
          <h1 className="mt-6 font-display text-5xl leading-tight text-white">
            Prospect dentists, track follow-ups, close faster.
          </h1>
          <p className="mt-6 max-w-lg text-base text-slate-300">
            DentLeads Lahore turns raw Google Maps research into a working CRM with reminders, CSV export,
            message generation, and a drag-and-drop pipeline built for one focused operator.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Manual-first import</p>
              <p className="mt-2 text-lg text-white">Safe Google Maps paste flow</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Pipeline control</p>
              <p className="mt-2 text-lg text-white">Status, reminders, WhatsApp drafts</p>
            </div>
          </div>
        </section>

        <section className="p-8 lg:p-12">
          <div className="mb-8 flex gap-3">
            <button
              type="button"
              className={`rounded-2xl px-4 py-2 ${mode === "login" ? "bg-brand-500 text-white" : "bg-white/5 text-slate-300"}`}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={`rounded-2xl px-4 py-2 ${mode === "register" ? "bg-brand-500 text-white" : "bg-white/5 text-slate-300"}`}
              onClick={() => setMode("register")}
              disabled={!setupRequired}
            >
              {setupRequired ? "Create First User" : "Registration Locked"}
            </button>
          </div>

          <h2 className="font-display text-3xl text-white">
            {mode === "register" ? "Create the operator account" : "Sign in to the cockpit"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {mode === "register"
              ? "Registration is only available until the first operator account exists."
              : "Use the email and password created during setup."}
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <label>
                <span className="label">Full Name</span>
                <input className="input" name="name" value={form.name} onChange={handleChange} required />
              </label>
            ) : null}
            <label>
              <span className="label">Email</span>
              <input className="input" type="email" name="email" value={form.email} onChange={handleChange} required />
            </label>
            <label>
              <span className="label">Password</span>
              <input
                className="input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </label>
            <button type="submit" className="button-primary w-full" disabled={submitting}>
              {submitting ? "Please wait..." : mode === "register" ? "Create Account" : "Login"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
