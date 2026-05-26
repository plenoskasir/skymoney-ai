import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/PageHeader";
import { formatIDR } from "@/lib/format";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Laporan — SkyMoney AI" }] }),
  component: Reports,
});

const COLORS = ["#0284c7", "#7dd3fc", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

function Reports() {
  const { data } = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const since = new Date(); since.setMonth(since.getMonth() - 5);
      const { data: tx } = await supabase
        .from("transactions")
        .select("type,amount,transaction_date,categories(name)")
        .gte("transaction_date", since.toISOString().slice(0, 10));
      const months: Record<string, { month: string; income: number; expense: number }> = {};
      const catTotals: Record<string, number> = {};
      (tx ?? []).forEach((t: any) => {
        const d = new Date(t.transaction_date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (!months[key]) months[key] = { month: key.slice(5), income: 0, expense: 0 };
        if (t.type === "income") months[key].income += Number(t.amount);
        else {
          months[key].expense += Number(t.amount);
          const c = t.categories?.name ?? "Lainnya";
          catTotals[c] = (catTotals[c] ?? 0) + Number(t.amount);
        }
      });
      const cats = Object.entries(catTotals).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 7);
      return { months: Object.values(months), cats };
    },
  });

  return (
    <>
      <PageHeader title="Laporan" />
      <div className="px-4 py-4 space-y-4">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-soft">
          <h2 className="font-semibold mb-2 text-sm">Pemasukan vs Pengeluaran (6 bulan)</h2>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={data?.months ?? []}>
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={10} tickFormatter={(v) => (v >= 1000 ? `${(v/1000).toFixed(0)}k` : v)} />
                <Tooltip formatter={(v: any) => formatIDR(Number(v))} />
                <Bar dataKey="income" fill="#22c55e" radius={4} />
                <Bar dataKey="expense" fill="#ef4444" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-4 shadow-soft">
          <h2 className="font-semibold mb-2 text-sm">Kategori Pengeluaran Terboros</h2>
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data?.cats ?? []} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80}>
                  {(data?.cats ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => formatIDR(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="text-sm space-y-1 mt-2">
            {(data?.cats ?? []).map((c, i) => (
              <li key={c.name} className="flex justify-between">
                <span className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />{c.name}</span>
                <span className="font-medium">{formatIDR(c.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
