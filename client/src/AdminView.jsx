import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronLeft, Trash2, RefreshCw } from 'lucide-react';
import { api } from './api.js';
import { C, Badge, Stat, Card, Btn, Alert, hexRgba } from './ui.jsx';
import GrowthRings from './GrowthRings.jsx';

function formatShort(ds) {
  if (!ds) return '—';
  return new Date(ds+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
}
function monthLabel(mk) {
  if (!mk) return '';
  const [y,m] = mk.split('-').map(Number);
  return new Date(y,m-1,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
}

function LearnerDetail({ learnerId, learnerName, categories, onBack }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const cat = categories[0];

  useEffect(()=>{
    api.getLogs(learnerId).then(data=>{
      setLogs(data);
      setLoading(false);
    }).catch(()=>setLoading(false));
  },[learnerId]);

  const learnerCat = logs[0]?.category;
  const color = (categories.find(c=>c.id===learnerCat)||{color:C.ink}).color;
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const monthLogs = logs.filter(e=>e.date.startsWith(thisMonth));
  const totalHours = Math.round(monthLogs.reduce((s,e)=>s+(e.minutes||0),0)/60*10)/10;
  const avgConf = monthLogs.length ? Math.round(monthLogs.reduce((s,e)=>s+(e.confidence||0),0)/monthLogs.length*10)/10 : '—';
  const topicsThisMonth = Array.from(new Set(monthLogs.map(e=>e.topic)));

  if (loading) return <div style={{padding:40,textAlign:'center',color:C.muted}}>Loading…</div>;

  return (
    <div>
      <button onClick={onBack} style={{display:'flex',alignItems:'center',gap:6,fontSize:13,color:C.muted,background:'none',border:'none',cursor:'pointer',marginBottom:20}}>
        <ChevronLeft size={16}/> Back to cohort
      </button>
      <div style={{marginBottom:20}}>
        <h2 className="serif" style={{fontSize:22,marginBottom:6}}>{learnerName}</h2>
        {learnerCat && <Badge categoryId={learnerCat} categories={categories} />}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:16,marginBottom:20}}>
        <Card>
          <h3 className="serif" style={{fontSize:17,marginBottom:16}}>Growth rings</h3>
          <GrowthRings logs={logs} color={color} />
        </Card>
        <Card>
          <h3 className="serif" style={{fontSize:17,marginBottom:12}}>{monthLabel(thisMonth)}</h3>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:16}}>
            <Stat label="Sessions" value={monthLogs.length} />
            <Stat label="Hours" value={totalHours} />
            <Stat label="Avg conf." value={avgConf} />
          </div>
          {topicsThisMonth.length > 0 && (
            <>
              <p style={{fontSize:11,textTransform:'uppercase',letterSpacing:'0.07em',color:C.muted,marginBottom:8}}>Topics covered</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                {topicsThisMonth.map(t=>(
                  <span key={t} style={{fontSize:12,borderRadius:999,padding:'3px 10px',backgroundColor:hexRgba(color,0.1),color}}>{t}</span>
                ))}
              </div>
            </>
          )}
          {monthLogs.length===0 && <p style={{fontSize:14,color:C.muted}}>No entries this month.</p>}
        </Card>
      </div>
      <Card>
        <h3 className="serif" style={{fontSize:17,marginBottom:16}}>All logs ({logs.length})</h3>
        <div style={{maxHeight:420,overflowY:'auto'}}>
          {logs.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=>(
            <div key={e.id} style={{borderRadius:10,border:`1px solid ${C.border}`,padding:'10px 14px',marginBottom:8}}>
              <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,marginBottom:6}}>
                <span className="mono" style={{fontSize:12,color:C.muted}}>{formatShort(e.date)}</span>
                <span style={{fontSize:14,fontWeight:500}}>{e.topic}</span>
                <span className="mono" style={{fontSize:12,color:C.muted}}>{e.minutes}m</span>
              </div>
              <p style={{fontSize:13,lineHeight:1.6,color:C.text}}>{e.notes}</p>
              {e.resource && <p style={{fontSize:12,color:C.muted,marginTop:4}}>Resource: {e.resource}</p>}
            </div>
          ))}
          {logs.length===0 && <p style={{color:C.muted,fontSize:14}}>No logs yet.</p>}
        </div>
      </Card>
    </div>
  );
}

export default function AdminView({ user, categories }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedName, setSelectedName] = useState('');
  const [delErr, setDelErr] = useState('');
  const [delConfirm, setDelConfirm] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try { setStats(await api.getStats()); } catch {}
    setLoading(false);
  }, []);

  useEffect(()=>{ reload(); },[reload]);

  const handleDelete = async (id) => {
    setDelErr('');
    try { await api.deleteLearner(id); await reload(); setDelConfirm(null); }
    catch(e) { setDelErr(e.message); }
  };

  if (selectedId) return (
    <LearnerDetail learnerId={selectedId} learnerName={selectedName} categories={categories} onBack={()=>{ setSelectedId(null); setSelectedName(''); }} />
  );

  if (loading || !stats) return <div style={{padding:40,textAlign:'center',color:C.muted}}>Loading…</div>;

  const filtered = catFilter==='all' ? stats.learners : stats.learners.filter(l=>l.category===catFilter);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
        <div>
          <h2 className="serif" style={{fontSize:24,marginBottom:4}}>Cohort overview</h2>
          <p style={{fontSize:13,color:C.muted}}>{stats.totalLearners} learners across {categories.length} tracks</p>
        </div>
        <button onClick={reload} style={{display:'flex',alignItems:'center',gap:6,fontSize:13,color:C.muted,background:'none',border:'none',cursor:'pointer'}}>
          <RefreshCw size={14}/> Refresh
        </button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
        <Stat label="Learners" value={stats.totalLearners} />
        <Stat label="Active today" value={stats.activeToday} />
        <Stat label="Hours this month" value={stats.totalHoursThisMonth} />
      </div>

      <Alert msg={delErr} />

      {/* Category filter */}
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {['all',...categories.map(c=>c.id)].map(id=>{
          const cat = id==='all' ? {name:'All tracks',color:C.ink} : categories.find(c=>c.id===id);
          const active = catFilter===id;
          return (
            <button key={id} onClick={()=>setCatFilter(id)} style={{
              fontSize:12,borderRadius:999,padding:'5px 14px',fontWeight:500,cursor:'pointer',
              border:`1.5px solid ${active?cat.color:C.border}`,
              backgroundColor: active?hexRgba(cat.color,0.12):'transparent',
              color: active?cat.color:C.muted,
            }}>{cat.name}</button>
          );
        })}
      </div>

      {/* Learner table */}
      <div style={{display:'flex',flexDirection:'column',gap:8}}>
        {filtered.length===0 && <p style={{color:C.muted,fontSize:14}}>No learners in this track yet.</p>}
        {filtered.map(l=>{
          const cat = categories.find(c=>c.id===l.category)||{color:C.ink};
          const isDel = delConfirm===l.id;
          return (
            <div key={l.id} style={{backgroundColor:C.surface,borderRadius:14,padding:'14px 18px',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
              <div style={{flex:1,minWidth:0,cursor:'pointer'}} onClick={()=>{ setSelectedId(l.id); setSelectedName(l.name); }}>
                <div style={{fontWeight:500,marginBottom:6}}>{l.name}</div>
                <Badge categoryId={l.category} categories={categories} />
              </div>
              <div style={{display:'flex',alignItems:'center',gap:20,flexWrap:'wrap'}}>
                <div style={{textAlign:'center'}}>
                  <div className="mono" style={{color:cat.color}}>{l.streak}</div>
                  <div style={{fontSize:11,color:C.muted}}>streak</div>
                </div>
                <div style={{textAlign:'center'}}>
                  <div className="mono">{l.monthHours}h</div>
                  <div style={{fontSize:11,color:C.muted}}>this month</div>
                </div>
                <div style={{textAlign:'center'}}>
                  <div className="mono" style={{fontSize:12,color:l.activeToday?'#6E8C5A':C.muted}}>
                    {l.activeToday ? 'Today ✓' : formatShort(l.lastLog)}
                  </div>
                  <div style={{fontSize:11,color:C.muted}}>last log</div>
                </div>
                <button onClick={()=>{ setSelectedId(l.id); setSelectedName(l.name); }} style={{background:'none',border:'none',cursor:'pointer',color:C.muted}}>
                  <ChevronRight size={18}/>
                </button>
                {!isDel
                  ? <button onClick={()=>setDelConfirm(l.id)} style={{background:'none',border:'none',cursor:'pointer',color:'#B2543A'}} title="Remove learner">
                      <Trash2 size={16}/>
                    </button>
                  : <div style={{display:'flex',gap:6}}>
                      <Btn small danger onClick={()=>handleDelete(l.id)}>Confirm</Btn>
                      <Btn small outline color={C.muted} onClick={()=>setDelConfirm(null)}>Cancel</Btn>
                    </div>
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
