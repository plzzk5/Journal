"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const routes = [
  { href: "/", label: "首页", prefix: "/" },
  { href: "/calendar", label: "历年足迹", prefix: "/calendar" },
];

function isActive(pathname: string, href: string, prefix: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(prefix + "/");
}

export function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {routes.map((item) => {
        const active = isActive(pathname, item.href, item.prefix);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper-0 ${
              active ? "bg-paper-2 font-medium text-ink" : "text-ink-muted hover:bg-paper-1 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/entry/new"
        className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper-0 shadow-sm transition-colors duration-200 hover:bg-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        写一页
      </Link>
    </>
  );
}
