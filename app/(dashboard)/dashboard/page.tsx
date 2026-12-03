import { redirect } from "next/navigation";
import { requireTenantProfile } from "@/lib/auth";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CircleDollarSign,
  ClipboardList,
  Laptop2,
  PackageCheck,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Warehouse,
  Wrench,
} from "lucide-react";
import { getDashboardData } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { AnimatedNumber } from "@/components/animated-number";
import { DashboardChart } from "@/components/dashboard-chart";
import { StatusPill } from "@/components/status-pill";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const profile=await requireTenantProfile();
  if(profile.role==="viewer")redirect("/my-dashboard");
  const params = await searchParams;
  const d = await getDashboardData();
  const recent = [...d.assets].sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at)).slice(0, 5);
  const utilization = d.total ? Math.round((d.assigned / d.total) * 100) : 0;
  const now=new Date();
  const months=Array.from({length:12},(_,i)=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-11+i,1)));
  const chartLabels=months.map(date=>date.toLocaleDateString("id-ID",{month:"short",timeZone:"UTC"}));
  const chartValues=months.map(date=>{
    const end=Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1);
    return d.assets.filter(asset=>new Date(asset.created_at).getTime()<end).length;
  });

  return <>
    {params.forbidden && <div className="banner warning"><ShieldAlert size={18} />Role kamu tidak memiliki akses ke area tersebut.</div>}

    <section className="dashboard-welcome">
      <div className="dashboard-welcome-copy">
        <span className="eyebrow light-eyebrow"><Sparkles size={13} /> Asset intelligence workspace</span>
        <h1>Keep every asset visible, accountable, and ready.</h1>
        <p>Monitor inventory health, employee custody, service risk, and purchasing signals from one operational command center.</p>
        <div className="welcome-actions"><Link href="/assets/new" className="button button-white"><Plus size={17} /> Add asset</Link><Link href="/requests" className="button button-glass"><ShoppingCart size={16} /> Review requests</Link></div>
      </div>
      <div className="dashboard-welcome-metric">
        <span>Portfolio utilization</span>
        <strong>{utilization}%</strong>
        <div className="welcome-progress"><i style={{ width: `${Math.min(100, utilization)}%` }} /></div>
        <small>{d.assigned} of {d.total} assets currently assigned</small>
      </div>
      <i className="welcome-orb orb-one" /><i className="welcome-orb orb-two" />
    </section>

    <div className="page-heading compact-heading"><div><span className="eyebrow">Command center</span><h2>Portfolio overview</h2><p>Live operational indicators across your asset estate.</p></div><Link href="/reports" className="text-link premium-text-link">Open analytics <ArrowUpRight size={14} /></Link></div>

    <section className="stats-grid premium-stats-grid">
      <article className="stat-card"><div className="stat-card-top"><div className="stat-icon blue"><Laptop2 size={20} /></div><span className="metric-delta positive">Live</span></div><span>Total assets</span><strong><AnimatedNumber value={d.total} /></strong><small>{d.assigned} currently assigned</small></article>
      <article className="stat-card"><div className="stat-card-top"><div className="stat-icon green"><CircleDollarSign size={20} /></div><span className="metric-delta">IDR</span></div><span>Asset value</span><strong className="money">{formatCurrency(d.value)}</strong><small>Recorded acquisition value</small></article>
      <article className="stat-card"><div className="stat-card-top"><div className="stat-icon violet"><ClipboardList size={20} /></div><span className={d.pendingRequests ? "metric-delta warning" : "metric-delta positive"}>{d.pendingRequests ? "Action" : "Clear"}</span></div><span>Pending requests</span><strong><AnimatedNumber value={d.pendingRequests} /></strong><small>Awaiting review</small></article>
      <article className="stat-card"><div className="stat-card-top"><div className="stat-icon amber"><Wrench size={20} /></div><span className={d.openTickets ? "metric-delta warning" : "metric-delta positive"}>{d.openTickets ? "Open" : "Clear"}</span></div><span>Open maintenance</span><strong><AnimatedNumber value={d.openTickets} /></strong><small>{d.maintenance} assets in maintenance</small></article>
    </section>

    <section className="signal-grid premium-signal-grid">
      <Link href="/assets?status=available" className="signal-card"><div className="signal-icon"><PackageCheck /></div><div><b>{d.available}</b><span>Available assets</span></div><ArrowUpRight size={15} className="signal-arrow" /></Link>
      <Link href="/inventory" className={d.lowStock ? "signal-card danger" : "signal-card"}><div className="signal-icon"><Warehouse /></div><div><b>{d.lowStock}</b><span>Low stock items</span></div><ArrowUpRight size={15} className="signal-arrow" /></Link>
      <Link href="/reports" className={d.warrantySoon ? "signal-card warning" : "signal-card"}><div className="signal-icon"><AlertTriangle /></div><div><b>{d.warrantySoon}</b><span>Warranty ≤ 90 days</span></div><ArrowUpRight size={15} className="signal-arrow" /></Link>
      <Link href="/assets?status=lost" className={d.lost ? "signal-card danger" : "signal-card"}><div className="signal-icon"><ShieldAlert /></div><div><b>{d.lost}</b><span>Lost / missing</span></div><ArrowUpRight size={15} className="signal-arrow" /></Link>
    </section>

    <section className="dashboard-grid">
      <article className="panel chart-panel premium-panel"><div className="panel-head"><div><span className="section-kicker">Pergerakan aset</span><h3>Asset trend</h3><p>Jumlah aset yang terdaftar sampai akhir setiap bulan (12 bulan terakhir)</p></div><span className="trend-chip">Inventaris internal</span></div><DashboardChart data={chartValues} labels={chartLabels} /></article>
      <article className="panel premium-panel"><div className="panel-head"><div><span className="section-kicker">Attention</span><h3>Perhatian operasional</h3><p>Items that deserve your next action</p></div></div><div className="attention-list"><div className="attention warning"><AlertTriangle size={18} /><div><b>{d.warrantySoon} warranties</b><span>within the alert window</span></div></div><div className="attention danger"><ShieldAlert size={18} /><div><b>{d.lost} assets</b><span>marked lost / missing</span></div></div><div className="attention info"><Wrench size={18} /><div><b>{d.openTickets} tickets</b><span>maintenance work in progress</span></div></div></div></article>
    </section>

    <section className="dashboard-grid lower">
      <article className="panel premium-panel"><div className="panel-head"><div><span className="section-kicker">Mix</span><h3>Category distribution</h3><p>Top asset groups in your portfolio</p></div></div><div className="category-list">{d.categories.map(([name, count], i) => <div key={name}><span className={`category-dot c${i}`} /><b>{name}</b><div className="category-track"><i style={{ width: `${Math.max(10, (count / Math.max(1, d.total)) * 100)}%` }} /></div><strong>{count}</strong></div>)}</div></article>
      <article className="panel premium-panel"><div className="panel-head"><div><span className="section-kicker">Activity</span><h3>Recent assets</h3><p>Latest lifecycle changes</p></div><Link href="/assets" className="text-link premium-text-link">View all <ArrowUpRight size={13} /></Link></div><div className="recent-list">{recent.map((asset) => <Link key={asset.id} href={`/assets/${asset.id}`}><div className="asset-icon premium">{asset.category_name?.[0] ?? "A"}</div><div><b>{asset.name}</b><span>{asset.asset_tag} · {asset.employee_name ?? asset.location_name ?? "Unassigned"}</span></div><StatusPill status={asset.status} /></Link>)}</div></article>
    </section>
  </>;
}
