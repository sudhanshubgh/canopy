import React from 'react';
import { Flame } from 'lucide-react';
import { C, hexRgba } from './ui.jsx';

function buildSegments(logs, year, month, color) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const segs = [];
  for (let d = 1; d <= 31; d++) {
    if (d > daysInMonth) { segs.push(C.bg); continue; }
    const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const entry = logs.find(e => e.date === ds);
    segs.push(entry ? hexRgba(color, 0.35 + (entry.confidence/5)*0.65) : C.border);
  }
  return segs;
}

function buildGradient(segs) {
  const n = segs.length, seg = 100/n, gap = seg*0.12;
  const stops = [];
  segs.forEach((color, i) => {
    const pos = i*seg;
    stops.push(`${color} ${pos.toFixed(2)}%`);
    stops.push(`${color} ${(pos+seg-gap).toFixed(2)}%`);
    stops.push(`${C.bg} ${(pos+seg-gap).toFixed(2)}%`);
    stops.push(`${C.bg} ${(pos+seg).toFixed(2)}%`);
  });
  return `conic-gradient(${stops.join(',')})`;
}

function computeStreak(logs) {
  const set = new Set(logs.map(e => e.date));
  const dk = d => d.toISOString().slice(0,10);
  let s = 0;
  const cur = new Date(); cur.setHours(0,0,0,0);
  if (!set.has(dk(cur))) cur.setDate(cur.getDate()-1);
  while (set.has(dk(cur))) { s++; cur.setDate(cur.getDate()-1); }
  return s;
}

export default function GrowthRings({ logs, color, numMonths = 3 }) {
  const streak = computeStreak(logs);
  const now = new Date();
  const rings = [];
  for (let i = 0; i < numMonths; i++) {
    const ref = new Date(now.getFullYear(), now.getMonth()-i, 1);
    const segs = buildSegments(logs, ref.getFullYear(), ref.getMonth(), color);
    rings.push({
      gradient: buildGradient(segs),
      label: ref.toLocaleDateString('en-US',{month:'short',year:'2-digit'}),
    });
  }

  const size = 220, thickness = 30;
  return (
    <div>
      <div style={{position:'relative',width:size,height:size,margin:'0 auto'}}>
        {rings.map((r,i) => (
          <div key={i} title={r.label} style={{
            position:'absolute', inset:i*thickness,
            borderRadius:'50%', background:r.gradient,
          }} />
        ))}
        <div style={{
          position:'absolute', inset:rings.length*thickness,
          borderRadius:'50%', backgroundColor:C.surface,
          boxShadow:`inset 0 0 0 1px ${C.border}`,
          display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
        }}>
          <Flame size={16} style={{color}} />
          <div className="mono" style={{fontSize:20,lineHeight:1.2,marginTop:2}}>{streak}</div>
          <div style={{fontSize:10,textTransform:'uppercase',letterSpacing:'0.07em',color:C.muted}}>streak</div>
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'center',gap:16,marginTop:12,flexWrap:'wrap'}}>
        {rings.map((r,i) => (
          <div key={i} style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:C.muted}}>
            <span style={{width:8,height:8,borderRadius:'50%',backgroundColor:hexRgba(color,1-i*0.3)}} />
            {r.label}
          </div>
        ))}
      </div>
    </div>
  );
}
