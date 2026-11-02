"use client";

import {
  Bell,
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderTree,
  Gift,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  Package,
  PanelLeft,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  Tags,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Dialog } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { api, authRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  badge?: "pending";
}

const MAIN: NavItem[] = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, badge: "pending" },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/inventaire", label: "Inventaire", icon: Boxes },
];

const GROUPS: { title: string; icon: LucideIcon; items: NavItem[] }[] = [
  {
    title: "Catalogue",
    icon: FolderTree,
    items: [
      { href: "/admin/produits?type=pack", label: "Packs", icon: Gift },
      { href: "/admin/categories", label: "Catégories", icon: FolderTree },
      { href: "/admin/collections", label: "Collections", icon: Layers },
      { href: "/admin/marques", label: "Marques", icon: Tags },
    ],
  },
  {
    title: "Marketing",
    icon: Tag,
    items: [
      { href: "/admin/coupons", label: "Codes promo", icon: Tag },
      { href: "/admin/avis", label: "Avis", icon: MessageSquareText },
      { href: "/admin/bannieres", label: "Bannières", icon: ImageIcon },
    ],
  },
  {
    title: "Contenu",
    icon: FileText,
    items: [
      { href: "/admin/pages", label: "Pages", icon: FileText },
      { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
      { href: "/admin/messages", label: "Messages", icon: Mail },
    ],
  },
];

const FOOTER: NavItem[] = [
  { href: "/admin/livraison", label: "Livraison", icon: Truck },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings, adminOnly: true },
];

const ALL_ITEMS = [...MAIN, ...GROUPS.flatMap((g) => g.items), ...FOOTER];

function isActive(pathname: string, href: string) {
  if (href.includes("?")) return false;
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function NavLink({ item, collapsed, pending, onNavigate, nested }: { item: NavItem; collapsed?: boolean; pending: number; onNavigate?: () => void; nested?: boolean }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  const count = item.badge === "pending" ? pending : 0;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
        active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-fg",
        collapsed && "justify-center px-0",
        nested && "py-1.5 font-normal",
      )}
    >
      {active && !nested && <span aria-hidden className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-accent" />}
      {!nested && <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />}
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && count > 0 && <span className="ml-auto rounded-md bg-success/12 px-1.5 py-0.5 text-[11px] font-semibold text-success tabular-nums">{count}</span>}
      {collapsed && count > 0 && <span aria-label={`${count} en attente`} className="absolute right-2 top-1.5 size-2 rounded-full bg-success" />}
    </Link>
  );
}

function NavGroup({ group, collapsed, pending, onNavigate }: { group: (typeof GROUPS)[number]; collapsed?: boolean; pending: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  const containsActive = group.items.some((i) => isActive(pathname, i.href));
  const [open, setOpen] = useState(containsActive);
  const Icon = group.icon;

  if (collapsed) return <>{group.items.map((i) => <NavLink key={i.href} item={i} collapsed pending={pending} onNavigate={onNavigate} />)}</>;

  return (
    <div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
        <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />
        {group.title}
        <ChevronDown className={cn("ml-auto size-4 text-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="ml-[21px] mt-0.5 space-y-0.5 border-l border-border pl-3">
          {group.items.map((i) => <NavLink key={i.href} item={i} pending={pending} onNavigate={onNavigate} nested />)}
        </div>
      )}
    </div>
  );
}

function Sidebar({ user, pending, collapsed, onToggle, onNavigate }: { user: User; pending: number; collapsed?: boolean; onToggle?: () => void; onNavigate?: () => void }) {
  const visible = (items: NavItem[]) => items.filter((i) => !i.adminOnly || user.role === "admin");
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center gap-2 border-b border-border px-5", collapsed && "justify-center px-0")}>
        <Link href="/admin" onClick={onNavigate} aria-label="Mesbah Watches — tableau de bord" className="flex items-center">
          {collapsed ? (
            // Collapsed: crop the artwork to the MW monogram above the wordmark.
            <span className="relative size-10 overflow-hidden">
              <Image src="/logo.avif" alt="" width={240} height={143} unoptimized className="absolute left-1/2 top-1 h-12 w-auto max-w-none -translate-x-1/2" />
            </span>
          ) : (
            <Image src="/logo.avif" alt="Mesbah Watches" width={240} height={143} unoptimized preload className="h-14 w-auto" />
          )}
        </Link>
        {onToggle && !collapsed && (
          <button type="button" onClick={onToggle} className="ml-auto rounded-lg p-1.5 text-subtle hover:bg-surface-2 hover:text-fg" aria-label="Réduire le menu">
            <PanelLeft className="size-[18px]" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <nav aria-label="Administration" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {collapsed && onToggle && (
          <button type="button" onClick={onToggle} className="mb-2 flex w-full justify-center rounded-xl py-2 text-subtle hover:bg-surface-2 hover:text-fg" aria-label="Agrandir le menu">
            <PanelLeft className="size-[18px] rotate-180" strokeWidth={1.75} />
          </button>
        )}
        <div className="space-y-0.5">
          {visible(MAIN).map((i) => <NavLink key={i.href} item={i} collapsed={collapsed} pending={pending} onNavigate={onNavigate} />)}
        </div>
        <div className="my-4 border-t border-border" />
        <div className="space-y-0.5">
          {GROUPS.map((g) => <NavGroup key={g.title} group={g} collapsed={collapsed} pending={pending} onNavigate={onNavigate} />)}
        </div>
      </nav>

      <div className="shrink-0 space-y-0.5 px-3 pb-4">
        {visible(FOOTER).map((i) => <NavLink key={i.href} item={i} collapsed={collapsed} pending={pending} onNavigate={onNavigate} />)}
        {!collapsed && (
          <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d3fae] via-[#2552d6] to-[#3b74ff] p-4 text-white shadow-lg shadow-accent/20">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/15">
              <ShoppingCart className="size-4" />
            </span>
            <p className="mt-3 text-sm font-semibold">{pending > 0 ? `${pending} commande${pending > 1 ? "s" : ""} à confirmer` : "Tout est à jour"}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/75">
              {pending > 0 ? "Appelez vos clients pour confirmer et lancer la livraison." : "Aucune commande en attente de confirmation."}
            </p>
            <Link
              href={pending > 0 ? "/admin/commandes?status=pending" : "/"}
              target={pending > 0 ? undefined : "_blank"}
              onClick={onNavigate}
              className="mt-3 flex h-9 items-center justify-center rounded-xl bg-white/95 text-xs font-semibold text-[#1f4bd1] hover:bg-white"
            >
              {pending > 0 ? "Traiter les commandes" : "Voir la boutique"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/** Jump to an admin page by name, or search orders. ⌘K / Ctrl+K focuses it. */
function CommandSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  // Rendered only after the session check, so reading navigator here is hydration-safe.
  const [mac] = useState(() => typeof navigator === "undefined" || /Mac|iPhone|iPad/.test(navigator.platform));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const term = q.trim().toLowerCase();
  const results = [
    ...ALL_ITEMS.filter((i) => term && i.label.toLowerCase().includes(term)).map((i) => ({ key: i.href, label: i.label, icon: i.icon, href: i.href })),
    ...(term ? [{ key: "orders", label: `Rechercher « ${q.trim()} » dans les commandes`, icon: Search, href: `/admin/commandes?q=${encodeURIComponent(q.trim())}` }] : []),
  ];

  const go = (href: string) => {
    router.push(href);
    setQ("");
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setIndex(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
          if (e.key === "Enter" && results[index]) go(results[index].href);
          if (e.key === "Escape") inputRef.current?.blur();
        }}
        placeholder="Rechercher…"
        aria-label="Rechercher une page ou une commande"
        className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-14 text-sm outline-none transition-colors placeholder:text-subtle focus:border-accent"
      />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-subtle">{mac ? "⌘K" : "Ctrl K"}</kbd>
      {open && results.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-xl">
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === index}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(r.href)} onMouseEnter={() => setIndex(i)} className={cn("flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm", i === index ? "bg-surface-2 text-fg" : "text-muted")}>
                <r.icon className="size-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProfileMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Mon compte" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-[#7aa2ff] text-sm font-semibold text-white ring-2 ring-surface">
        {initials}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-60 rounded-xl border border-border bg-surface p-1.5 shadow-xl">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-subtle">{user.email} · {user.role === "admin" ? "Administrateur" : "Équipe"}</p>
          </div>
          <div className="my-1 border-t border-border" />
          <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
            <ExternalLink className="size-4" /> Voir la boutique
          </Link>
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/10">
            <LogOut className="size-4" /> Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}

const COLLAPSE_KEY = "admin.sidebar.collapsed";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return typeof window !== "undefined" && localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [pending, setPending] = useState(0);

  useEffect(() => {
    authRequest<{ user: User | null }>("admin-me").then(({ user: u }) => {
      if (!u) router.replace(`/admin/connexion?redirect=${encodeURIComponent(pathname)}`);
      else setUser(u);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh the pending badge on navigation, so confirming orders clears it.
  useEffect(() => {
    if (!user) return;
    api
      .get<{ status_counts: Record<string, number> }>("/admin/orders?status=pending&per_page=1")
      .then((r) => setPending(Number(r.status_counts.pending ?? 0)))
      .catch(() => {});
  }, [user, pathname]);

  if (!user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="text-subtle" />
      </div>
    );
  }

  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  };

  const logout = async () => {
    await authRequest("admin-logout", {});
    router.replace("/admin/connexion");
  };

  return (
    <div className={cn("lg:grid print:block", collapsed ? "lg:grid-cols-[4.75rem_1fr]" : "lg:grid-cols-[16.5rem_1fr]")}>
      <aside className="sticky top-0 hidden h-dvh border-r border-border bg-surface lg:block print:!hidden">
        <Sidebar user={user} pending={pending} collapsed={collapsed} onToggle={toggle} />
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur-md md:px-8 print:hidden">
          <button type="button" className="rounded-lg p-2 hover:bg-surface-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Menu">
            <Menu className="size-5" />
          </button>
          <CommandSearch />
          <div className="flex-1" />
          <ThemeToggle className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted hover:bg-surface-2 hover:text-fg" />
          <Link href="/admin/commandes?status=pending" aria-label={pending ? `${pending} commandes à confirmer` : "Notifications"} className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted hover:bg-surface-2 hover:text-fg">
            <Bell className="size-[18px]" strokeWidth={1.75} />
            {pending > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-surface" />}
          </Link>
          <ProfileMenu user={user} onLogout={logout} />
        </header>
        <main className="mx-auto max-w-[96rem] px-4 py-6 md:px-8 md:py-8 print:p-0">{children}</main>
      </div>
      <Dialog open={menu} onClose={() => setMenu(false)} title="Administration" side="left">
        <Sidebar user={user} pending={pending} onNavigate={() => setMenu(false)} />
      </Dialog>
    </div>
  );
}

export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
