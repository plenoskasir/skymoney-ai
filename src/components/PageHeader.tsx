import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  title: string;
  back?: string;
  right?: ReactNode;
}
export function PageHeader({ title, back, right }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border safe-top">
      <div className="mx-auto max-w-md flex items-center gap-2 px-4 h-14">
        {back ? (
          <Link to={back} className="-ml-2 p-2 rounded-full hover:bg-muted">
            <ChevronLeft className="size-5" />
          </Link>
        ) : null}
        <h1 className="text-base font-semibold flex-1 truncate">{title}</h1>
        {right}
      </div>
    </header>
  );
}
