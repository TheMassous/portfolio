import type { ReactNode } from "react";

export function LinkButton({ href, download, children }: { href: string; download?: boolean; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      download={download}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="inline-flex min-h-11 items-center rounded-lg bg-night px-4 py-2 font-semibold text-paper hover:bg-night-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      {children}
    </a>
  );
}
