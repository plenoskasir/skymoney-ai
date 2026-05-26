import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { formatIDR } from "@/lib/format";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/goals")({
  head: () => ({ meta: [{ title: "Target Tabungan — SkyMoney AI" }] }),
  component: Goals,
});

function Goals() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("0");
  const [deadline, setDeadline] = useState("");

  const { data } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => (await supabase.from("goals").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("goals").insert({
      user_id: user!.id, title: title.trim(), target_amount: Number(target),
      current_amount: Number(current) || 0, deadline: deadline || null,
    });
    if (error) return toast.error(error.message);
    setTitle(""); setTarget(""); setCurrent("0"); setDeadline("");
    qc.invalidateQueries({ queryKey: ["goals"] });
  };

  const remove = async (id: string) => {
    await supabase.from("goals").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["goals"] });
  };

  return (
    <>
      <PageHeader title="Target Tabungan" back="/app/profile" />
      <div className="px-4 py-4 space-y-4">
        <form onSubmit={add} className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div><Label>Nama target</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Target</Label><Input type="number" value={target} onChange={(e) => setTarget(e.target.value)} required /></div>
            <div><Label>Terkumpul</Label><Input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
          </div>
          <div><Label>Deadline</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
          <Button type="submit" className="w-full gradient-sky">Tambah Target</Button>
        </form>
        <div className="space-y-2">
          {(data ?? []).map((g) => {
            const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100);
            return (
              <div key={g.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex justify-between items-start">
                  <div><div className="font-semibold">{g.title}</div><div className="text-xs text-muted-foreground">{formatIDR(g.current_amount)} dari {formatIDR(g.target_amount)}</div></div>
                  <Button variant="ghost" size="icon" onClick={() => remove(g.id)}><Trash2 className="size-4" /></Button>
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
