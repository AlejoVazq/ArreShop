import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-t-line pb-3">
      <h2 className="text-[22px] font-bold tracking-[-0.015em] sm:text-[26px]">{title}</h2>
      {href && link ? (
        <Link href={href} className="inline-flex h-10 shrink-0 items-center gap-1 text-[14.5px] font-semibold underline-offset-4 hover:underline">
          {link} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">{children}</div>;
}
