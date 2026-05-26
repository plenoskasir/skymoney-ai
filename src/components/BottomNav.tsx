import { Link, useLocation } from "@tanstack/react-router";
import { Home, ListOrdered, Plus, BarChart3, User } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = { to: string; label: string; icon: typeof Home; primary?: boolean };
const items: Item[] = [
  { to: "/app/dashboard", label: "Home", icon: Home },
  { to: "/app/transactions", label: "Transaksi", icon: ListOrdered },
  { to: "/app/add", label: "Tambah", icon: Plus, primary: true },
  { to: "/app/reports", label: "Laporan", icon: BarChart3 },
  { to: "/app/profile", label: "Profil", icon: User },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur safe-bottom">
      <div className="mx-auto max-w-md grid grid-cols-5 items-end px-2 pt-1">
        {items.map((it) => {
          const active = pathname.startsWith(it.to);
          const Icon = it.icon;
          if (it.primary) {
            return (
              <Link
                key={it.to}
                to={it.to}
                className="flex flex-col items-center justify-center -mt-6"
                aria-label={it.label}
              >
                <span className="size-14 rounded-full gradient-sky shadow-soft flex items-center justify-center text-primary-foreground">
                  <Icon className="size-7" />
                </span>
                <span className="mt-1 text-[10px] font-medium text-muted-foreground">{it.label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={it.to}
              to={it.to}
              className={cn(
                "flex flex-col items-center justify-center py-2 gap-0.5 text-xs",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              <span className="text-[11px]">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
