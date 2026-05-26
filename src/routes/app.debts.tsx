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

export const Route = createFileRoute("/app/debts")({
  head: () => ({ meta: [{ title: "Hutang & Piutang — SkyMoney AI" }] }),
  component: Debts,
});

function Debts() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [type, setType] = useState<"owe" | "lent">("owe");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState("");

  const { data } = useQuery({
    queryKey: ["debts"],
    queryFn: async () => (await supabase.from("debts").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from("debts").insert({
      user_id: user!.id, type, person_name: name.trim(), amount: Number(amount), due_date: due || null,
    });
    setName(""); setAmount(""); setDue("");
    qc.invalidateQueries({ queryKey: ["debts"] });
  };
  const toggle = async (id: string, status: string) => {
    await supabase.from("debts").update({ status: status === "paid" ? "unpaid" : "paid" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["debts"] });
  };
  const remove = async (id: string) => { await supabase.from("debts").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["debts"] }); };

  return (
    <>
      <PageHeader title="Hutang & Piutang" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-muted rounded-xl p-1">
            {([{v:"owe",l:"Saya berhutang"},{v:"lent",l:"Saya meminjamkan"}] as const).map((t) => (
              <button key={t.v} type="button" onClick={() => setType(t.v)}
                className={`rounded-lg py-2 text-xs font-medium ${type === t.v ? "bg-card shadow" : "text-muted-foreground"}`}>{t.l}</button>
            ))}
          </div>
          <div><Label>Nama orang</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Nominal</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
            <div><Label>Jatuh tempo</Label><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
          </div>
          <Button type="submit" className="w-full gradient-sky">Tambah</Button>
        </form>
        <div className="bg-card rounded-2xl border border-border divide-y">
          {(data ?? []).map((d) => (
            <div key={d.id} className="p-3 flex justify-between items-center">
              <div>
                <div className="font-medium text-sm">{d.person_name}</div>
                <div className="text-xs text-muted-foreground">{d.type === "owe" ? "Saya berhutang" : "Dipinjamkan"}{d.due_date ? ` · ${formatDate(d.due_date)}` : ""}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={d.status === "paid" ? "text-success font-semibold text-sm" : "font-semibold text-sm"}>{formatIDR(d.amount)}</span>
                <Button variant="ghost" size="icon" onClick={() => toggle(d.id, d.status)}><Check className={`size-4 ${d.status === "paid" ? "text-success" : ""}`} /></Button>
                <Button variant="ghost" size="icon" onClick={() => remove(d.id)}><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
