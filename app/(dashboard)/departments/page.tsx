import Link from "next/link";
import { Building2, Users } from "lucide-react";
import { getAssets, getEmployees } from "@/lib/data";
import { requireManager } from "@/lib/auth";
export default async function DepartmentsPage(){
  await requireManager();const [employees,assets]=await Promise.all([getEmployees(),getAssets()]);
  const byDepartment=new Map<string,{employees:number,assets:number}>();
  for(const e of employees){const name=e.department?.trim()||"Belum ditentukan";const row=byDepartment.get(name)||{employees:0,assets:0};row.employees++;row.assets+=assets.filter(a=>a.assigned_to===e.id).length;byDepartment.set(name,row);}
  return <><div className="page-heading"><div><span className="eyebrow">MASTER DATA</span><h1>Departemen</h1><p>Ikhtisar distribusi karyawan dan aset berdasarkan departemen.</p></div><Link href="/employees" className="button button-secondary"><Users size={16}/> Kelola karyawan</Link></div>
  <div className="internal-guide"><Building2 size={21}/><div><b>Data departemen berasal dari Employee Master</b><p>Untuk mengubah departemen, perbarui data karyawan. Halaman ini menampilkan ringkasannya tanpa membuat master ganda.</p></div></div>
  <div className="internal-grid">{[...byDepartment.entries()].sort((a,b)=>b[1].employees-a[1].employees).map(([name,stats])=><article className="panel internal-stat" key={name}><span>{name}</span><strong>{stats.employees} <small>karyawan</small></strong><small>{stats.assets} aset sedang dipinjamkan</small></article>)}</div>
  {!byDepartment.size&&<div className="panel internal-empty">Data departemen akan muncul setelah karyawan terdaftar.</div>}
  </>;
}
