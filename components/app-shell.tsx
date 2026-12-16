"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity, BarChart3, Bell, Box, Building2, ChevronDown, ChevronLeft, ChevronRight,
  ClipboardCheck, ClipboardList, FileWarning, History, Laptop, LayoutDashboard,
  LoaderCircle, LogOut, MapPin, Menu, Moon, Plus, ScanLine, Settings,
  ShoppingCart, Sun, Tags, Truck, UserRound, UserRoundX, Users, Warehouse, Wrench, X,
} from "lucide-react";
import type { Profile } from "@/lib/types";
import { roleLabel } from "@/lib/utils";
import { logoutAction } from "@/app/actions";
import { GlobalSearch } from "@/components/global-search";

type NavItem = { href: string; label: string; icon: typeof Box };
const adminOverview: NavItem[] = [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }];
const adminOperations: NavItem[] = [
  { href: "/assets", label: "Aset Kantor", icon: Laptop },
  { href: "/assignments", label: "Serah Terima Aset", icon: ClipboardCheck },
  { href: "/requests", label: "Permintaan Aset", icon: ShoppingCart },
  { href: "/maintenance", label: "Perbaikan & Perawatan", icon: Wrench },
  { href: "/stock-opname", label: "Stock Opname", icon: ScanLine },
  { href: "/inventory", label: "Stok Perlengkapan", icon: Warehouse },
  { href: "/issues", label: "Laporan Kerusakan", icon: FileWarning },
];
const adminMaster: NavItem[] = [
  { href: "/employees", label: "Karyawan", icon: Users },
  { href: "/departments", label: "Departemen", icon: Building2 },
  { href: "/locations", label: "Lokasi Aset", icon: MapPin },
  { href: "/categories", label: "Kategori Aset", icon: Tags },
  { href: "/vendors", label: "Vendor", icon: Truck },
];
const adminGovernance: NavItem[] = [
  { href: "/offboarding", label: "Offboarding Karyawan", icon: UserRoundX },
  { href: "/reports", label: "Laporan", icon: BarChart3 },
  { href: "/audit", label: "Riwayat Aktivitas", icon: History },
  { href: "/settings/organization", label: "Pengaturan", icon: Settings },
];
const employeeNav: NavItem[] = [
  { href: "/my-dashboard", label: "Beranda Saya", icon: LayoutDashboard },
  { href: "/my-assets", label: "Aset Saya", icon: Laptop },
  { href: "/requests", label: "Permintaan Saya", icon: ClipboardList },
  { href: "/issues", label: "Laporkan Kerusakan", icon: FileWarning },
  { href: "/my-profile", label: "Profil Saya", icon: UserRound },
];

// Must be a descendant of the Link whose navigation it tracks.
function PendingIndicator({ compact = false }: { compact?: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <span className={compact ? "af-nav-pending compact" : "af-nav-pending"} aria-hidden="true">
      {pending && <LoaderCircle size={14} className="af-loading-spin" />}
    </span>
  );
}

// Replaces the bell rather than adding another inline element to the square icon button.
function NotificationIcon({ unreadCount }: { unreadCount: number }) {
  const { pending } = useLinkStatus();
  return (
    <>
      {pending ? (
        <LoaderCircle size={18} className="af-loading-spin" aria-hidden="true" />
      ) : (
        <>
          <Bell size={18} aria-hidden="true" />
          {unreadCount > 0 && <i />}
        </>
      )}
    </>
  );
}

function NavEntry({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} className={active ? "nav-item active" : "nav-item"}
      title={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined}>
      <span className="nav-icon-wrap"><Icon size={18} /></span>
      {!collapsed && <span className="nav-link-text">{item.label}</span>}
      <PendingIndicator compact={collapsed} />
      {active && <i className="nav-active-indicator" />}
    </Link>
  );
}

function LogoutButton({ collapsed }: { collapsed: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="nav-item logout" title={collapsed ? "Keluar" : undefined}
      disabled={pending} aria-busy={pending}>
      <span className="nav-icon-wrap">
        {pending ? <LoaderCircle size={18} className="af-loading-spin" /> : <LogOut size={18} />}
      </span>
      {!collapsed && <span>{pending ? "Keluar..." : "Keluar"}</span>}
    </button>
  );
}

export function AppShell({ profile, unreadCount, children }: {
  profile: Profile; unreadCount: number; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const employee = profile.role === "viewer";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [masterOpen, setMasterOpen] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("assetflow-theme");
    const enabled = saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(enabled);
    document.documentElement.dataset.theme = enabled ? "dark" : "light";
    setMasterOpen(localStorage.getItem("assetflow-master-nav") !== "closed");
  }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("assetflow-theme", next ? "dark" : "light");
    document.documentElement.dataset.theme = next ? "dark" : "light";
  }
  function toggleMaster() {
    setMasterOpen(v => {
      localStorage.setItem("assetflow-master-nav", v ? "closed" : "open");
      return !v;
    });
  }
  const initials = useMemo(() => profile.full_name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase(), [profile.full_name]);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const masterActive = adminMaster.some(({ href }) => isActive(href));

  const navGroup = (items: NavItem[], heading: string, isCollapsed: boolean) => (
    <section className="nav-group" aria-label={heading}>
      {!isCollapsed && <span className="nav-group-label">{heading}</span>}
      {items.map(item => <NavEntry key={item.href} item={item} active={isActive(item.href)} collapsed={isCollapsed} />)}
    </section>
  );

  // Render sidebar separately for desktop/mobile; avoids duplicated element IDs.
  const renderSidebar = (isCollapsed: boolean, mobile = false) => (
    <>
      <div className="sidebar-top">
        <Link href={employee ? "/my-dashboard" : "/dashboard"} className="brand" aria-label="AssetFlow home">
          <span className="brand-mark"><Box size={19} /></span>
          {!isCollapsed && <span>AssetFlow</span>}
          <PendingIndicator compact />
        </Link>
        {!mobile && !isCollapsed && <button type="button" className="icon-button desktop-only sidebar-collapse"
          onClick={() => setCollapsed(true)} aria-label="Perkecil sidebar" title="Perkecil sidebar">
          <ChevronLeft size={17} />
        </button>}
      </div>
      {!isCollapsed && <div className="tenant-chip"><div className="tenant-icon"><Building2 size={16}/></div>
        <div><b>{profile.organization_name ?? "Kantor"}</b><span>Internal Asset Management</span></div></div>}
      <nav className="nav-list" aria-label="Menu utama">
        {employee ? navGroup(employeeNav, "KARYAWAN", isCollapsed) : <>
          {navGroup(adminOverview, "OVERVIEW", isCollapsed)}
          {navGroup(adminOperations, "OPERASIONAL ASET", isCollapsed)}
          <section className="nav-group" aria-label="Master Data">
            {!isCollapsed && <button type="button" className={`nav-group-trigger ${masterActive ? "has-active" : ""}`}
              onClick={toggleMaster} aria-expanded={masterOpen}
              aria-controls={mobile ? "master-data-nav-mobile" : "master-data-nav"}>
              <span>MASTER DATA</span><ChevronDown size={14} className={masterOpen ? "chevron expanded" : "chevron"}/>
            </button>}
            {(isCollapsed || masterOpen) && <div id={mobile ? "master-data-nav-mobile" : "master-data-nav"} className="master-data-items">
              {adminMaster.map(item => <NavEntry key={item.href} item={item} active={isActive(item.href)} collapsed={isCollapsed}/>)}
            </div>}
          </section>
          {navGroup(profile.role === "super_admin" ? adminGovernance : adminGovernance.filter(
            x => x.href !== "/audit" && x.href !== "/settings/organization"
          ), "KONTROL & LAPORAN", isCollapsed)}
        </>}
      </nav>
      <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{initials}</div>
        {!isCollapsed && <div><b>{profile.full_name}</b><span>{roleLabel(profile.role)}</span></div>}
      </div><form action={logoutAction}><LogoutButton collapsed={isCollapsed}/></form></div>
    </>
  );

  const mobileLinks = employee ? employeeNav.slice(0, 3) : [adminOverview[0], adminOperations[0], adminOperations[4]];
  return <div className="app-frame">
    <motion.aside animate={{width:collapsed?82:258}} transition={{type:"spring",stiffness:300,damping:32}}
      className="sidebar desktop-sidebar">{renderSidebar(collapsed)}</motion.aside>
    <AnimatePresence>{mobileOpen && <>
      <motion.div className="mobile-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
        onClick={() => setMobileOpen(false)}/>
      <motion.aside className="sidebar mobile-sidebar" initial={{x:-310}} animate={{x:0}} exit={{x:-310}}
        transition={{type:"spring",damping:28,stiffness:280}}>
        <button type="button" className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Tutup navigasi"><X size={20}/></button>
        {renderSidebar(false, true)}
      </motion.aside>
    </>}</AnimatePresence>
    <div className="workspace"><header className="topbar"><div className="topbar-left">
      <button type="button" className="icon-button mobile-menu" onClick={() => {setCollapsed(false);setMobileOpen(true);}}
        aria-label="Buka menu"><Menu size={20}/></button>
      {collapsed && <button type="button" className="icon-button af-expand-sidebar desktop-only"
        onClick={() => setCollapsed(false)} aria-label="Perbesar sidebar" title="Perbesar sidebar">
        <ChevronRight size={19}/>
      </button>}
      {employee ? <div className="employee-header-label">Portal Karyawan · Aset Kantor</div> : <GlobalSearch/>}
    </div><div className="topbar-actions"><span className="system-health"><Activity size={15}/><span>Internal</span></span>
      {!employee && <Link href="/assets/new" className="quick-create desktop-quick">
        <Plus size={16}/><span>Tambah Aset</span><PendingIndicator compact/>
      </Link>}
      <Link className="icon-button notification-button" href="/notifications"
        aria-label={`Notifikasi${unreadCount>0?` (${unreadCount} belum dibaca)`:""}`}>
        <NotificationIcon unreadCount={unreadCount}/>
      </Link>
      <button type="button" className="icon-button" onClick={toggleTheme} aria-label="Ubah tema">
        {dark?<Sun size={18}/>:<Moon size={18}/>}
      </button>
      <div className="topbar-profile"><div className="avatar small">{initials}</div>
        <div className="topbar-profile-copy desktop-profile-copy"><b>{profile.full_name}</b><span>{roleLabel(profile.role)}</span></div>
      </div>
    </div></header>
      <main className="content"><motion.div key={pathname} initial={{opacity:0,y:9}} animate={{opacity:1,y:0}}
        transition={{duration:.22,ease:"easeOut"}}>{children}</motion.div></main>
      <nav className="mobile-bottom-nav" aria-label="Navigasi ponsel">
        {mobileLinks.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href}
          className={isActive(item.href)?"active":""}><Icon size={19}/><span>{item.label}</span><PendingIndicator compact/></Link>; })}
        <button type="button" onClick={() => {setCollapsed(false);setMobileOpen(true);}}><Menu size={19}/><span>Lainnya</span></button>
      </nav>
    </div>
  </div>;
}
