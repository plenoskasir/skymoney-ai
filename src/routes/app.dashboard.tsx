import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { formatIDR } from "@/lib/format";
import { Wallet, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SkyMoney AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const uid = user!.id;

  const { data } = useQuery({
    queryKey: ["dashboard", uid],
    queryFn: async () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
      const [w, t, recent] = await Promise.all([
        supabase.from("wallets").select("balance"),
        supabase.from("transactions").select("type,amount").gte("transaction_date", start).lte("transaction_date", end),
        supabase.from("transactions").select("id,type,amount,note,transaction_date,categories(name,color,icon),wallets(name)").order("transaction_date", { ascending: false }).order("created_at", { ascending: false }).limit(5),
      ]);
      const totalBalance = (w.data ?? []).reduce((s, r) => s + Number(r.balance), 0);
      const income = (t.data ?? []).filter((r) => r.type === "income").reduce((s, r) => s + Number(r.amount), 0);
      const expense = (t.data ?? []).filter((r) => r.type === "expense").reduce((s, r) => s + Number(r.amount), 0);
      return { totalBalance, income, expense, recent: recent.data ?? [] };
    },
  });

  return (
    <>
      <PageHeader title="SkyMoney AI" />
      <div className="px-4 py-4 space-y-4">
        <div className="rounded-3xl gradient-sky text-primary-foreground p-5 shadow-soft">
          <div className="flex items-center gap-2 opacity-90 text-sm">
            <Wallet className="size-4" /> Total Saldo
          </div>
          <div className="text-3xl font-bold mt-1">{formatIDR(data?.totalBalance ?? 0)}</div>
          <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
            <div className="bg-white/15 rounded-xl p-3">
              <div className="flex items-center gap-1 opacity-90"><TrendingUp className="size-3.5" /> Pemasukan</div>
              <div className="font-semibold mt-0.5">{formatIDR(data?.income ?? 0)}</div>
            </div>
            <div className="bg-white/15 rounded-xl p-3">
              <div className="flex items-center gap-1 opacity-90"><TrendingDown className="size-3.5" /> Pengeluaran</div>
              <div className="font-semibold mt-0.5">{formatIDR(data?.expense ?? 0)}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { to: "/app/wallets", label: "Dompet" },
            { to: "/app/categories", label: "Kategori" },
            { to: "/app/budgets", label: "Budget" },
            { to: "/app/goals", label: "Target" },
            { to: "/app/bills", label: "Tagihan" },
            { to: "/app/debts", label: "Hutang" },
          ].map((m) => (
            <Link key={m.to} to={m.to} className="rounded-2xl bg-card border border-border p-3 text-center text-sm font-medium shadow-soft hover:bg-accent/40">
              {m.label}
            </Link>
          ))}
        </div>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold">Transaksi Terbaru</h2>
            <Link to="/app/transactions" className="text-xs text-primary flex items-center gap-1">Semua <ArrowRight className="size-3" /></Link>
          </div>
          <div className="bg-card rounded-2xl border border-border divide-y divide-border">
            {(data?.recent ?? []).length === 0 && (
              <div className="p-6 text-center text-sm text-muted-foreground">Belum ada transaksi</div>
            )}
            {data?.recent.map((t: any) => (
              <div key={t.id} className="flex items-center justify-between p-3">
                <div>
                  <div className="font-medium text-sm">{t.categories?.name ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{t.note || t.wallets?.name}</div>
                </div>
                <div className={t.type === "income" ? "text-success font-semibold" : "text-destructive font-semibold"}>
                  {t.type === "income" ? "+" : "-"}{formatIDR(t.amount)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
