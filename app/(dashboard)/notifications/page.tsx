import Link from "next/link";
import {Bell,Check,CheckCheck} from "lucide-react";
import {markNotificationReadAction,markAllNotificationsReadAction} from "@/app/actions";
import {getNotifications} from "@/lib/data";
import {formatDate} from "@/lib/utils";
export default async function NotificationsPage({searchParams}:{searchParams:Promise<{readAll?:string;demoMutation?:string}>}){
 const params=await searchParams;const rows=await getNotifications();const unread=rows.filter(n=>!n.read_at).length;
 return <>
  {params.readAll&&<div className="banner success" role="status">Semua notifikasi berhasil ditandai sebagai sudah dibaca.</div>}
  {params.demoMutation&&<div className="banner info">Preview mode: perubahan notifikasi tidak disimpan.</div>}
  <div className="page-heading"><div><span className="eyebrow">INBOX</span><h1>Notifikasi</h1><p>{unread?`${unread} notifikasi belum dibaca`:"Tidak ada notifikasi baru"}.</p></div>
  {unread>0&&<form action={markAllNotificationsReadAction}><button className="button button-secondary"><CheckCheck size={16}/> Tandai semua dibaca</button></form>}</div>
  <div className="notification-list">{rows.map(n=><article className={n.read_at?"panel notification-card read":"panel notification-card"} key={n.id}><div className="notification-icon"><Bell size={17}/></div><div><h3>{n.title}</h3><p>{n.body}</p><span>{formatDate(n.created_at,{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}</span></div><div className="notification-actions">{n.link&&<Link href={n.link} className="button button-secondary">Buka</Link>}{!n.read_at&&<form action={markNotificationReadAction}><input type="hidden" name="id" value={n.id}/><button className="icon-button" aria-label={`Tandai dibaca: ${n.title}`}><Check size={16}/></button></form>}</div></article>)}
  {!rows.length&&<div className="panel internal-empty"><Bell size={28}/><h3>Belum ada notifikasi</h3><p>Notifikasi yang benar-benar masuk akan muncul di sini. Indikator merah hanya tampil kalau ada yang belum dibaca.</p></div>}</div>
 </>;
}
