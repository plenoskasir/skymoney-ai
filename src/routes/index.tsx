import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Wallet, ShieldCheck, BarChart3, Smartphone, Receipt, Target } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkyMoney AI — Catat Keuangan Pribadi Lebih Mudah" },
      { name: "description", content: "Aplikasi catatan keuangan pribadi: pemasukan, pengeluaran, dompet, budget, target tabungan, tagihan, dan laporan. Bisa di-install di HP sebagai PWA." },
    ],
  }),
  component: Landing,
});

function Feature({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="rounded-2xl bg-card p-5 shadow-soft border border-border">
      <div className="size-10 rounded-xl gradient-sky text-primary-foreground flex items-center justify-center mb-3">
        <Icon className="size-5" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1">{desc}</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto max-w-5xl px-4 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/icon-512.png" alt="SkyMoney" width={36} height={36} className="rounded-lg" />
          <span className="font-bold text-lg">SkyMoney AI</span>
        </div>
        <div className="flex gap-2">
          <Link to="/login"><Button variant="ghost" size="sm">Masuk</Button></Link>
          <Link to="/register"><Button size="sm">Daftar</Button></Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="text-center pt-10 pb-14">
          <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-accent text-accent-foreground">
            PWA · Bisa diinstall di HP
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">
            Catat Keuangan Pribadi <br />
            <span className="bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent">Lebih Mudah & Aman</span>
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            SkyMoney AI bantu kamu kelola pemasukan, pengeluaran, dompet, budget, target tabungan, tagihan, dan laporan — semua dalam satu aplikasi.
          </p>
          <div className="mt-6 flex gap-3 justify-center">
            <Link to="/register"><Button size="lg" className="gradient-sky shadow-soft">Mulai Gratis</Button></Link>
            <Link to="/login"><Button size="lg" variant="outline">Sudah punya akun</Button></Link>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-16">
          <Feature icon={Wallet} title="Multi Dompet" desc="Cash, Bank, DANA, OVO, GoPay, ShopeePay — semua di satu tempat." />
          <Feature icon={Receipt} title="Foto Struk" desc="Simpan bukti transaksi langsung dari kamera atau galeri." />
          <Feature icon={BarChart3} title="Laporan Visual" desc="Grafik pemasukan vs pengeluaran, kategori terboros, dan tren." />
          <Feature icon={Target} title="Budget & Target" desc="Atur batas bulanan dan target tabungan dengan progress jelas." />
          <Feature icon={ShieldCheck} title="Aman Privat" desc="Data terenkripsi & terisolasi per user. Hanya kamu yang lihat." />
          <Feature icon={Smartphone} title="Install di HP" desc="Add to Home Screen — jalan seperti aplikasi native." />
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SkyMoney AI
      </footer>
    </div>
  );
}
