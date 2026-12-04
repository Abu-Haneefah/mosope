"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ConfirmModal";

export type SidebarCounts = {
  cashPending?: number;
  pledgesPromised?: number;
  registryTotal?: number;
};

export function AdminNav({
  counts,
  children,
}: {
  counts?: SidebarCounts;
  children?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setConfirmLogout(false);
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const links = [
    {
      href: "/admin",
      label: "Overview",
      badge: undefined,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      href: "/admin/cash",
      label: "Cash Gifts",
      badge: counts?.cashPending,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      ),
    },
    {
      href: "/admin/pledges",
      label: "Physical Pledges",
      badge: counts?.pledgesPromised,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
        </svg>
      ),
    },
    {
      href: "/admin/registry",
      label: "Registry Items",
      badge: counts?.registryTotal,
      icon: (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <circle cx="4" cy="6" r="1" />
          <circle cx="4" cy="12" r="1" />
          <circle cx="4" cy="18" r="1" />
        </svg>
      ),
    },
  ];

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin Navigation" className="space-y-1.5">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            style={active ? { background: "var(--grad-button)" } : undefined}
            className={`flex items-center justify-between rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors ${
              active
                ? "text-porcelain shadow-xs"
                : "text-berry hover:bg-mist/50 hover:text-plum"
            }`}
          >
            <span className="flex items-center gap-2.5">
              {link.icon}
              <span>{link.label}</span>
            </span>
            {typeof link.badge === "number" && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  active
                    ? "bg-white/20 text-porcelain"
                    : "bg-mist text-plum"
                }`}
              >
                {link.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="border-b border-petal/70 bg-white px-5 py-3.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-lilac uppercase">
              #MOSOPE&rsquo;27 Admin
            </p>
            <p className="font-display text-[17px] text-plum">
              Mustopha &amp; Īmān
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="cursor-pointer rounded-full border border-petal bg-porcelain px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-plum uppercase"
            >
              {mobileOpen ? "Close" : "Menu"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="cursor-pointer rounded-full border border-sage-soft px-3 py-1.5 text-[11px] font-semibold tracking-wider text-lilac uppercase"
            >
              Log out
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="mt-4 border-t border-petal/40 pt-3">
            {renderLinks(() => setMobileOpen(false))}
          </div>
        )}
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-petal/70 lg:bg-white lg:px-5 lg:py-7">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-lilac uppercase">
            #MOSOPE&rsquo;27 Admin
          </p>
          <p className="mt-1 font-display text-[19px] text-plum">
            Mustopha &amp; Īmān
          </p>
          <div className="mt-3">
            <span className="inline-block rounded-full bg-plum px-3.5 py-1 font-display text-[10px] tracking-[0.14em] text-porcelain uppercase">
              30 Jan 2027
            </span>
          </div>

          <div className="mt-8">{renderLinks()}</div>
        </div>

        <div className="border-t border-petal/50 pt-5">
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-full border border-petal bg-porcelain px-4 py-2.5 text-[12px] font-semibold tracking-wider text-plum-deep uppercase transition-colors hover:bg-mist/60"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-rose"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">{children}</div>

      <ConfirmModal
        open={confirmLogout}
        title="Log out of Super Admin?"
        description="You will need to sign in again with your Supabase email and password to access the dashboard."
        confirmLabel="Log out"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
