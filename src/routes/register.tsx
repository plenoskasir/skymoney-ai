import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Daftar — SkyMoney AI" }] }),
  component: RegisterPage,
});

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});

function RegisterPage() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) nav({ to: "/app/dashboard", replace: true }); }, [user, nav]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ name, email, password });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + "/app/dashboard",
        data: { full_name: name },
      },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Akun dibuat. Selamat datang!");
  };

  const onGoogle = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/app/dashboard" });
    if (res.error) toast.error("Gagal mendaftar dengan Google");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-sky-50 to-background">
      <div className="w-full max-w-sm bg-card rounded-3xl shadow-soft border border-border p-6">
        <div className="text-center mb-6">
          <img src="/icon-512.png" alt="" width={56} height={56} className="mx-auto rounded-xl" />
          <h1 className="mt-3 text-2xl font-bold">Daftar</h1>
          <p className="text-sm text-muted-foreground">Mulai catat keuangan pribadimu</p>
        </div>

        <Button onClick={onGoogle} variant="outline" className="w-full">Daftar dengan Google</Button>

        <div className="flex items-center gap-3 my-4 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" /> atau <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <Label htmlFor="name">Nama</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-xs text-muted-foreground mt-1">Minimal 8 karakter.</p>
          </div>
          <Button type="submit" className="w-full gradient-sky" disabled={busy}>{busy ? "Memproses..." : "Buat Akun"}</Button>
        </form>

        <p className="mt-4 text-sm text-center text-muted-foreground">
          Sudah punya akun? <Link to="/login" className="text-primary font-medium">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
