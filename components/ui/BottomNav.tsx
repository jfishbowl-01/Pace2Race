"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, BarChart2, User } from "lucide-react";

const tabs = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/plan", icon: Calendar, label: "Plan" },
  { href: "/progress", icon: BarChart2, label: "Progress" },
  { href: "/profile", icon: User, label: "Profile" },
];

const HIDDEN_PATHS = ["/login", "/signup"];

export default function BottomNav() {
  const pathname = usePathname();

  const isHidden =
    HIDDEN_PATHS.includes(pathname) || pathname.startsWith("/invite/");

  if (isHidden) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-[#1e293b] z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full min-w-[44px]"
            >
              <Icon
                size={22}
                color={active ? "#60a5fa" : "#64748b"}
                strokeWidth={active ? 2.5 : 2}
              />
              <span
                className="text-[10px] font-medium"
                style={{ color: active ? "#60a5fa" : "#64748b" }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
