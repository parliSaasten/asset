import Link from "next/link";

export default function NotFound() {
  return <main className="not-found"><div><span>404</span><h1>Asset tidak ditemukan</h1><p>Record mungkin sudah tidak tersedia atau URL tidak valid.</p><Link href="/assets" className="button button-primary">Back to assets</Link></div></main>;
}
