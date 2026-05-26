import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatIDR, formatDate } from "@/lib/format";
import { Trash2, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/bills")({
  head: () => ({ meta: [{ title: "Tagihan — SkyMoney AI" }] }),
  component: Bills,
});

function Bills() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState("");
  const [freq, setFreq] = useState<"once" | "weekly" | "monthly" | "yearly">("monthly");

  const { data } = useQuery({
    queryKey: ["bills"],
    queryFn: async () => (await supabase.from("bills").select("*").order("due_date")).data ?? [],
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("bills").insert({
      user_id: user!.id, title: title.trim(), amount: Number(amount), due_date: due, frequency: freq,
    });
    if (error) return toast.error(error.message);
    setTitle(""); setAmount(""); setDue("");
    qc.invalidateQueries({ queryKey: ["bills"] });
  };

  const toggle = async (id: string, status: string) => {
    await supabase.from("bills").update({ status: status === "paid" ? "unpaid" : "paid" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["bills"] });
  };
  const remove = async (id: string) => { await supabase.from("bills").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["bills"] }); };

  return (
    <>
      <PageHeader title="Tagihan" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div><Label>Nama tagihan</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Nominal</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
            <div><Label>Jatuh tempo</Label><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} required /></div>
          </div>
          <div><Label>Frekuensi</Label>
            <select value={freq} onChange={(e) => setFreq(e.target.value as any)} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
              <option value="once">Sekali</option><option value="weekly">Mingguan</option><option value="monthly">Bulanan</option><option value="yearly">Tahunan</option>
            </select>
          </div>
          <Button type="submit" className="w-full gradient-sky">Tambah Tagihan</Button>
        </form>
        <div className="bg-card rounded-2xl border border-border divide-y">
          {(data ?? []).map((b) => (
            <div key={b.id} className="p-3 flex justify-between items-center">
              <div><div className="font-medium text-sm">{b.title}</div><div className="text-xs text-muted-foreground">{formatDate(b.due_date)} · {b.frequency}</div></div>
              <div className="flex items-center gap-2">
                <span className={b.status === "paid" ? "text-success font-semibold text-sm" : "font-semibold text-sm"}>{formatIDR(b.amount)}</span>
                <Button variant="ghost" size="icon" onClick={() => toggle(b.id, b.status)}><Check className={`size-4 ${b.status === "paid" ? "text-success" : ""}`} /></Button>
                <Button variant="ghost" size="icon" onClick={() => remove(b.id)}><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
