import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/app/add")({
  head: () => ({ meta: [{ title: "Tambah Transaksi — SkyMoney AI" }] }),
  component: AddTx,
});

function AddTx() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [type, setType] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [wallets, setWallets] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const [w, c] = await Promise.all([
        supabase.from("wallets").select("id,name").order("created_at"),
        supabase.from("categories").select("id,name,type").order("name"),
      ]);
      setWallets(w.data ?? []);
      setCats(c.data ?? []);
      if (w.data?.[0]) setWalletId(w.data[0].id);
    })();
  }, []);

  const filteredCats = cats.filter((c) => c.type === type);

  useEffect(() => {
    if (filteredCats[0]) setCategoryId(filteredCats[0].id);
  }, [type, cats.length]);

  const compressImage = async (f: File): Promise<Blob> => {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = URL.createObjectURL(f);
    });
    const max = 1280;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return new Promise((res) => canvas.toBlob((b) => res(b!), "image/jpeg", 0.8)!);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast.error("Nominal tidak valid");
    if (!walletId) return toast.error("Pilih dompet");
    setBusy(true);
    try {
      let receipt_path: string | null = null;
      if (file && type === "expense") {
        if (file.size > 10 * 1024 * 1024) throw new Error("File terlalu besar (max 10MB)");
        const blob = await compressImage(file);
        const path = `${user!.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from("receipts").upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        receipt_path = path;
      }
      const { error } = await supabase.from("transactions").insert({
        user_id: user!.id,
        wallet_id: walletId,
        category_id: categoryId || null,
        type,
        amount: amt,
        note: note || null,
        transaction_date: date,
        receipt_path,
      });
      if (error) throw error;
      toast.success("Transaksi tersimpan");
      nav({ to: "/app/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Tambah Transaksi" back="/app/dashboard" />
      <form onSubmit={onSubmit} className="px-4 py-4 space-y-4">
        <div className="grid grid-cols-2 gap-2 bg-muted rounded-xl p-1">
          {(["expense", "income"] as const).map((t) => (
            <button type="button" key={t} onClick={() => setType(t)}
              className={`rounded-lg py-2 text-sm font-medium ${type === t ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}>
              {t === "expense" ? "Pengeluaran" : "Pemasukan"}
            </button>
          ))}
        </div>

        <div>
          <Label>Nominal (Rp)</Label>
          <Input type="number" inputMode="numeric" min="0" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </div>

        <div>
          <Label>Kategori</Label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
            {filteredCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div>
          <Label>Dompet</Label>
          <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
            {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>

        <div>
          <Label>Tanggal</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>

        <div>
          <Label>Catatan</Label>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
        </div>

        {type === "expense" && (
          <div>
            <Label>Foto Struk (opsional)</Label>
            <Input type="file" accept="image/*" capture="environment" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
        )}

        <Button type="submit" className="w-full gradient-sky" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</Button>
      </form>
    </>
  );
}
