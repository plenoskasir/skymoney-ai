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
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const Route = createFileRoute("/app/budgets")({
  head: () => ({ meta: [{ title: "Budget — SkyMoney AI" }] }),
  component: Budgets,
});

function Budgets() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const now = new Date();
  const month = now.getMonth() + 1, year = now.getFullYear();
  const [catId, setCatId] = useState("");
  const [limit, setLimit] = useState("");

  const { data: cats } = useQuery({
    queryKey: ["categories-expense"],
    queryFn: async () => (await supabase.from("categories").select("id,name").eq("type", "expense").order("name")).data ?? [],
  });

  const { data: budgets } = useQuery({
    queryKey: ["budgets", month, year],
    queryFn: async () => {
      const { data: b } = await supabase.from("budgets").select("id,amount_limit,categories(id,name)").eq("month", month).eq("year", year);
      const start = new Date(year, month - 1, 1).toISOString().slice(0, 10);
      const end = new Date(year, month, 0).toISOString().slice(0, 10);
      const { data: tx } = await supabase.from("transactions").select("amount,category_id").eq("type", "expense").gte("transaction_date", start).lte("transaction_date", end);
      const spent: Record<string, number> = {};
      (tx ?? []).forEach((t: any) => { spent[t.category_id] = (spent[t.category_id] ?? 0) + Number(t.amount); });
      return (b ?? []).map((x: any) => ({ ...x, spent: spent[x.categories?.id] ?? 0 }));
    },
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catId || !limit) return;
    const { error } = await supabase.from("budgets").upsert({ user_id: user!.id, category_id: catId, amount_limit: Number(limit), month, year }, { onConflict: "user_id,category_id,month,year" });
    if (error) return toast.error(error.message);
    setLimit("");
    qc.invalidateQueries({ queryKey: ["budgets"] });
  };

  return (
    <>
      <PageHeader title="Budget Bulanan" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div><Label>Kategori</Label>
            <select value={catId} onChange={(e) => setCatId(e.target.value)} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
              <option value="">— pilih —</option>
              {(cats ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div><Label>Limit per bulan</Label><Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} /></div>
          <Button type="submit" className="w-full gradient-sky">Simpan Budget</Button>
        </form>
        <div className="space-y-2">
          {(budgets ?? []).map((b: any) => {
            const pct = Math.min(100, (b.spent / Number(b.amount_limit)) * 100);
            const warn = pct >= 80;
            return (
              <div key={b.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex justify-between text-sm font-medium"><span>{b.categories?.name}</span>
                  <span className={warn ? "text-destructive" : ""}>{formatIDR(b.spent)} / {formatIDR(b.amount_limit)}</span>
                </div>
                <Progress value={pct} className="mt-2" />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
