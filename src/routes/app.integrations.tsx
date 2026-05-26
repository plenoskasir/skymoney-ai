import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/integrations")({
  head: () => ({ meta: [{ title: "Integrasi — SkyMoney AI" }] }),
  component: Integrations,
});

function Integrations() {
  return (
    <>
      <PageHeader title="Integrasi" back="/app/profile" />
      <div className="px-4 py-4 space-y-3">
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-3"><Send className="size-5 text-primary" /><div className="flex-1">
            <div className="font-semibold">Telegram</div>
            <div className="text-xs text-muted-foreground">Status: belum terhubung</div>
          </div></div>
          <p className="text-xs text-muted-foreground mt-2">Akan dipakai untuk catat transaksi via chat & reminder.</p>
          <Button className="w-full mt-3" variant="outline" onClick={() => toast.info("Segera hadir")}>Hubungkan Telegram</Button>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-3"><MessageCircle className="size-5 text-primary" /><div className="flex-1">
            <div className="font-semibold">WhatsApp</div>
            <div className="text-xs text-muted-foreground">Status: belum terhubung</div>
          </div></div>
          <p className="text-xs text-muted-foreground mt-2">Akan dipakai untuk reminder & laporan harian.</p>
          <Button className="w-full mt-3" variant="outline" onClick={() => toast.info("Segera hadir")}>Hubungkan WhatsApp</Button>
        </div>
      </div>
    </>
  );
}
