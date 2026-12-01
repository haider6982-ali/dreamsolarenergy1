"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected authentication error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white border border-solar-border rounded-3xl p-6 sm:p-8 shadow-xl">
      {/* Brand Lockup */}
      <div className="text-center mb-8">
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-solar-border bg-white p-1 mx-auto shadow-sm mb-3">
          <Image
            src="/dream-solar-logo.jpg"
            alt="Dream Solar Energy"
            fill
            className="object-cover"
          />
        </div>
        <h1 className="font-display font-black text-2xl text-solar-navy tracking-tight">
          Admin Sign In
        </h1>
        <p className="text-xs text-solar-muted mt-1">
          Dream Solar Energy Management Console
        </p>
      </div>

      {/* Error notification */}
      {errorMessage && (
        <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dreamsolarenergy.co"
              className="w-full pl-10 pr-4 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-none focus:border-solar-navy focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-solar-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-10 py-2.5 bg-solar-alabaster border border-solar-border rounded-xl text-xs sm:text-sm text-solar-navy focus:outline-none focus:border-solar-navy focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-solar-muted hover:text-solar-navy p-1 cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span>Authenticating...</span>
          ) : (
            <>
              <span>Sign In to Dashboard</span>
              <ArrowRight className="w-4 h-4 text-solar-amber" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-4 border-t border-solar-border text-center">
        <p className="text-[11px] text-solar-muted">
          Authorized personnel only. Contact business owner for access.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-solar-muted">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
