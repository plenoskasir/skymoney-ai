import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatIDR } from "@/lib/format";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/wallets")({
  head: () => ({ meta: [{ title: "Dompet — SkyMoney AI" }] }),
  component: Wallets,
});

function Wallets() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("0");

  const { data } = useQuery({
    queryKey: ["wallets"],
    queryFn: async () => (await supabase.from("wallets").select("*").order("created_at")).data ?? [],
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from("wallets").insert({ user_id: user!.id, name: name.trim(), balance: Number(balance) || 0 });
    if (error) return toast.error(error.message);
    setName(""); setBalance("0");
    qc.invalidateQueries({ queryKey: ["wallets"] });
    toast.success("Dompet ditambahkan");
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus dompet? Semua transaksinya juga akan terhapus.")) return;
    const { error } = await supabase.from("wallets").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["wallets"] });
  };

  return (
    <>
      <PageHeader title="Dompet" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div><Label>Nama dompet</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="DANA, BCA, Cash..." /></div>
          <div><Label>Saldo awal</Label><Input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} /></div>
          <Button type="submit" className="w-full gradient-sky">Tambah Dompet</Button>
        </form>
        <div className="bg-card rounded-2xl border border-border divide-y">
          {(data ?? []).map((w) => (
            <div key={w.id} className="p-3 flex justify-between items-center">
              <div><div className="font-medium text-sm">{w.name}</div><div className="text-xs text-muted-foreground">{w.type}</div></div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{formatIDR(w.balance)}</span>
                <Button variant="ghost" size="icon" onClick={() => remove(w.id)}><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
