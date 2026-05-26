import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/PageHeader";
import { formatIDR, formatDate } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/transactions")({
  head: () => ({ meta: [{ title: "Transaksi — SkyMoney AI" }] }),
  component: TxPage,
});

function TxPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");

  const { data } = useQuery({
    queryKey: ["transactions", typeFilter],
    queryFn: async () => {
      let qb = supabase
        .from("transactions")
        .select("id,type,amount,note,transaction_date,categories(name),wallets(name)")
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(200);
      if (typeFilter !== "all") qb = qb.eq("type", typeFilter);
      const { data } = await qb;
      return data ?? [];
    },
  });

  const list = (data ?? []).filter((t: any) =>
    q ? (t.note ?? "").toLowerCase().includes(q.toLowerCase()) || (t.categories?.name ?? "").toLowerCase().includes(q.toLowerCase()) : true,
  );

  const remove = async (id: string) => {
    if (!confirm("Hapus transaksi ini?")) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Dihapus");
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  return (
    <>
      <PageHeader title="Transaksi" />
      <div className="px-4 py-3 space-y-3">
        <Input placeholder="Cari catatan atau kategori..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="grid grid-cols-3 gap-2 bg-muted rounded-xl p-1">
          {[
            { v: "all", l: "Semua" },
            { v: "income", l: "Pemasukan" },
            { v: "expense", l: "Pengeluaran" },
          ].map((f) => (
            <button key={f.v} onClick={() => setTypeFilter(f.v as any)}
              className={`rounded-lg py-2 text-xs font-medium ${typeFilter === f.v ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}>
              {f.l}
            </button>
          ))}
        </div>

        <div className="bg-card rounded-2xl border border-border divide-y">
          {list.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">Tidak ada data</div>}
          {list.map((t: any) => (
            <div key={t.id} className="flex items-center justify-between p-3 gap-2">
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{t.categories?.name ?? "—"}</div>
                <div className="text-xs text-muted-foreground truncate">{t.note || t.wallets?.name} · {formatDate(t.transaction_date)}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={t.type === "income" ? "text-success font-semibold text-sm" : "text-destructive font-semibold text-sm"}>
                  {t.type === "income" ? "+" : "-"}{formatIDR(t.amount)}
                </span>
                <Button variant="ghost" size="icon" onClick={() => remove(t.id)}><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
