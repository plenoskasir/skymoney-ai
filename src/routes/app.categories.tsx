import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/categories")({
  head: () => ({ meta: [{ title: "Kategori — SkyMoney AI" }] }),
  component: Cats,
});

function Cats() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [type, setType] = useState<"expense" | "income">("expense");

  const { data } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("type").order("name")).data ?? [],
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from("categories").insert({ user_id: user!.id, name: name.trim(), type, is_default: false });
    if (error) return toast.error(error.message);
    setName("");
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus kategori?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  return (
    <>
      <PageHeader title="Kategori" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-muted rounded-xl p-1">
            {(["expense", "income"] as const).map((t) => (
              <button type="button" key={t} onClick={() => setType(t)}
                className={`rounded-lg py-2 text-sm font-medium ${type === t ? "bg-card shadow" : "text-muted-foreground"}`}>
                {t === "expense" ? "Pengeluaran" : "Pemasukan"}
              </button>
            ))}
          </div>
          <div><Label>Nama kategori</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <Button type="submit" className="w-full gradient-sky">Tambah</Button>
        </form>
        <div className="bg-card rounded-2xl border border-border divide-y">
          {(data ?? []).map((c) => (
            <div key={c.id} className="p-3 flex justify-between items-center">
              <div><div className="font-medium text-sm">{c.name}</div><div className="text-xs text-muted-foreground">{c.type === "income" ? "Pemasukan" : "Pengeluaran"}</div></div>
              <Button variant="ghost" size="icon" onClick={() => remove(c.id)}><Trash2 className="size-4" /></Button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
