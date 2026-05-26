import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/app/install")({
  head: () => ({ meta: [{ title: "Install ke HP — SkyMoney AI" }] }),
  component: InstallGuide,
});

function InstallGuide() {
  return (
    <>
      <PageHeader title="Install ke HP" back="/app/profile" />
      <div className="px-4 py-4 space-y-4 text-sm">
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-semibold mb-2">Android (Chrome)</h2>
          <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
            <li>Buka menu titik tiga di kanan atas</li>
            <li>Pilih <b>Install app</b> atau <b>Add to Home Screen</b></li>
            <li>Konfirmasi — ikon SkyMoney muncul di layar utama</li>
          </ol>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-semibold mb-2">iPhone (Safari)</h2>
          <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
            <li>Ketuk ikon <b>Share</b> (kotak panah ke atas)</li>
            <li>Pilih <b>Add to Home Screen</b></li>
            <li>Ketuk <b>Add</b> — siap dipakai seperti aplikasi</li>
          </ol>
        </div>
      </div>
    </>
  );
}
