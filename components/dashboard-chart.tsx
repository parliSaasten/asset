"use client";

import { motion } from "motion/react";

/** Counts of retained assets registered up to each of the past 12 month-ends. */
export function DashboardChart({ data, labels }:{data:number[];labels:string[]}) {
  const width=680,height=180,pad=10;
  const series=data.length===12?data:Array(12).fill(0);
  const max=Math.max(1,...series);
  const min=0;
  const points=series.map((v,i)=>{
    const x=pad+i*((width-pad*2)/(series.length-1));
    const y=height-pad-((v-min)/(max-min))*(height-pad*2);
    return `${x},${y}`;
  }).join(" ");
  return <div className="chart-wrap">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Pertumbuhan aset tercatat dalam 12 bulan terakhir">
      <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity=".24"/><stop offset="100%" stopColor="var(--accent)" stopOpacity="0"/></linearGradient></defs>
      {[35,75,115,155].map(y=><line key={y} x1="0" y1={y} x2={width} y2={y} className="grid-line"/>) }
      <motion.polyline points={`${pad},${height-pad} ${points} ${width-pad},${height-pad}`} fill="url(#area)" stroke="none" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.8}}/>
      <motion.polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:1.1,ease:"easeOut"}}/>
    </svg>
    <div className="chart-labels">{[0,2,4,6,8,11].map(i=><span key={i}>{labels[i]??"—"}</span>)}</div>
  </div>;
}
