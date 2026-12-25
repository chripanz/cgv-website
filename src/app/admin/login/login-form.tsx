"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminErrorMessage, adminJson } from "@/components/admin/admin-fetch";
import { ArrowLeft, ArrowRight } from "@/components/public/icons";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    try {
      const res = await adminJson<{ mustChangePassword?: boolean; error?: string }>("/api/auth/login", {
        method: "POST",
        body: { username: fd.get("username"), password: fd.get("password") },
      });
      if (res.ok) {
        const data: { mustChangePassword?: boolean; error?: string } = await res.json().catch(() => ({}));
        router.push(data.mustChangePassword ? "/admin/password" : "/admin/dashboard");
        router.refresh();
      } else {
        setError(await adminErrorMessage(res, "Credenziali non valide."));
      }
    } catch {
      setError("Impossibile contattare il server. Riprova più tardi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-night px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-line bg-surface p-7 sm:p-9">
        <h1 className="font-serif text-3xl leading-tight text-paper">Accesso amministratore</h1>
        {error && <p role="alert" className="mt-5 rounded-xl border border-err/30 bg-err/10 px-4 py-3 text-sm text-err">{error}</p>}
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="username" className="field-label">Username</label>
            <input id="username" name="username" type="text" autoComplete="username" autoFocus required className="field" />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
          </div>
          <button type="submit" disabled={loading} className="btn btn-marker w-full py-3">
            {loading ? "Accesso in corso…" : "Entra"}{!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 border-t border-line pt-5 text-sm text-mist transition-colors hover:text-paper">
          <ArrowLeft className="h-4 w-4" /> Torna al sito
        </Link>
      </section>
    </main>
  );
}
