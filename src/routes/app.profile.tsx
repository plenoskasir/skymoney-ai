import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Wallet, Tag, Target, Receipt, HandCoins, PiggyBank, Download, Smartphone, MessageCircle, LogOut } from "lucide-react";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profil — SkyMoney AI" }] }),
  component: Profile,
});

const menu = [
  { to: "/app/wallets", icon: Wallet, label: "Dompet" },
  { to: "/app/categories", icon: Tag, label: "Kategori" },
  { to: "/app/budgets", icon: PiggyBank, label: "Budget Bulanan" },
  { to: "/app/goals", icon: Target, label: "Target Tabungan" },
  { to: "/app/bills", icon: Receipt, label: "Tagihan & Reminder" },
  { to: "/app/debts", icon: HandCoins, label: "Hutang & Piutang" },
  { to: "/app/export", icon: Download, label: "Export Data" },
  { to: "/app/install", icon: Smartphone, label: "Install ke HP" },
  { to: "/app/integrations", icon: MessageCircle, label: "Telegram & WhatsApp" },
];

function Profile() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <PageHeader title="Profil" />
      <div className="px-4 py-4 space-y-4">
        <div className="bg-card rounded-2xl p-4 border border-border shadow-soft flex items-center gap-3">
          <div className="size-12 rounded-full gradient-sky text-primary-foreground flex items-center justify-center font-bold">
            {(user?.email?.[0] ?? "S").toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-semibold truncate">{user?.user_metadata?.full_name ?? user?.email}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border divide-y">
          {menu.map((m) => (
            <Link key={m.to} to={m.to} className="flex items-center gap-3 px-4 py-3 hover:bg-accent/30">
              <m.icon className="size-5 text-primary" />
              <span className="text-sm font-medium flex-1">{m.label}</span>
              <span className="text-muted-foreground">›</span>
            </Link>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={async () => { await signOut(); nav({ to: "/" }); }}>
          <LogOut className="size-4" /> Keluar
        </Button>
      </div>
    </>
  );
}
