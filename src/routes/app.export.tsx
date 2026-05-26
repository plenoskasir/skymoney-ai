import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/app/export")({
  head: () => ({ meta: [{ title: "Export Data — SkyMoney AI" }] }),
  component: ExportPage,
});

function ExportPage() {
  const exportCSV = async () => {
    const { data, error } = await supabase
      .from("transactions")
      .select("transaction_date,type,amount,note,categories(name),wallets(name)")
      .order("transaction_date", { ascending: false });
    if (error) return toast.error(error.message);
    const rows = [["Tanggal", "Tipe", "Nominal", "Kategori", "Dompet", "Catatan"]];
    (data ?? []).forEach((t: any) => {
      rows.push([t.transaction_date, t.type, String(t.amount), t.categories?.name ?? "", t.wallets?.name ?? "", (t.note ?? "").replace(/[\n,]/g, " ")]);
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `skymoney-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV diunduh");
  };

  return (
    <>
      <PageHeader title="Export Data" back="/app/profile" />
      <div className="px-4 py-4 space-y-3">
        <p className="text-sm text-muted-foreground">Unduh data transaksi kamu untuk diolah di Excel atau Google Sheets.</p>
        <Button className="w-full gradient-sky" onClick={exportCSV}>Export CSV</Button>
        <Button className="w-full" variant="outline" onClick={() => window.print()}>Cetak / Simpan PDF</Button>
      </div>
    </>
  );
}
