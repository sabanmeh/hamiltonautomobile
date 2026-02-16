"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Email ou mot de passe incorrect");
      setLoading(false);
    } else {
      router.push(callbackUrl);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="text-center mb-10">
        <h1 className="text-2xl font-light tracking-wider text-white mb-2">
          HAMILTON AUTOMOBILE
        </h1>
        <p className="text-sm text-[#737373]">Administration</p>
      </div>

      {/* Login form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-sm text-[#A3A3A3] mb-2"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-[#141414] border border-[#262626] rounded-lg px-4 py-3 text-white placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0] transition-colors"
            placeholder="admin@hamilton-automobile.ch"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm text-[#A3A3A3] mb-2"
          >
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-[#141414] border border-[#262626] rounded-lg px-4 py-3 text-white placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0] transition-colors"
            placeholder="Mot de passe"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full border border-[#C0C0C0]/50 text-[#C0C0C0] py-3 text-sm tracking-widest uppercase hover:bg-white/5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-[#737373] text-xs mt-10">
        &copy; 2026 Hamilton Automobile AG &mdash; Propulse par Beazy
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md text-center">
          <div className="text-[#737373] text-sm">Chargement...</div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
