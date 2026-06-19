import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { api } from './api.js';
import { C, Badge, Stat, Card, Btn, Alert, hexRgba } from './ui.jsx';
import GrowthRings from './GrowthRings.jsx';
import LogForm from './LogForm.jsx';

function formatShort(ds) {
  return new Date(ds+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
}
function monthLabel(mk) {
  const [y,m] = mk.split('-').map(Number);
  return new Date(y,m-1,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
}
function monthKey(ds) { return ds.slice(0,7); }
function todayKey() { return new Date().toISOString().slice(0,10); }

function LogRow({ entry, color, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [delConfirm, setDelConfirm] = useState(false);
  return (
    <div style={{borderRadius:12,border:`1.5px solid ${C.border}`,overflow:'hidden',marginBottom:8}}>
      <button onClick={()=>setOpen(!open)} style={{
        width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
        padding:'10px 14px',background:'none',border:'none',cursor:'pointer',textAlign:'left',
        gap:12,
      }}>
        <div style={{display:'flex',alignItems:'center',gap:12,minWidth:0}}>
          <span className="mono" style={{fontSize:12,color:C.muted,flexShrink:0}}>{formatShort(entry.date)}</span>
          <span style={{fontSize:14,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{entry.topic}</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
          <span className="mono" style={{fontSize:12,color:C.muted}}>{entry.minutes}m</span>
          <div style={{display:'flex',gap:3}}>
            {[1,2,3,4,5].map(i=>(
              <span key={i} style={{width:6,height:6,borderRadius:'50%',backgroundColor:i<=entry.confidence?color:C.border}} />
            ))}
          </div>
          <ChevronDown size={14} style={{transform:open?'rotate(180deg)':'none',transition:'transform 0.15s'}} />
        </div>
      </button>
      {open && (
        <div style={{padding:'4px 14px 14px',borderTop:`1px solid ${C.border}`}}>
          <p style={{fontSize:14,lineHeight:1.7,marginBottom:8}}>{entry.notes}</p>
          {entry.resource && <p style={{fontSize:12,color:C.muted}}>Resource: {entry.resource}</p>}
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <Btn small outline color={C.muted} onClick={()=>onEdit(entry)}>
              <Pencil size={12}/> Edit
            </Btn>
            {!delConfirm
              ? <Btn small outline danger onClick={()=>setDelConfirm(true)}><Trash2 size={12}/> Delete</Btn>
              : <>
                  <Btn small danger onClick={()=>onDelete(entry.id)}>Confirm delete</Btn>
                  <Btn small outline color={C.muted} onClick={()=>setDelConfirm(false)}>Cancel</Btn>
                </>
            }
          </div>
        </div>
      )}
    </div>
  );
}

export default function LearnerView({ user, categories }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editEntry, setEditEntry] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [delErr, setDelErr] = useState('');

  const cat = categories.find(c => c.id === user.category) || { color: C.ink, name: user.category };

  const reload = useCallback(async () => {
    setLoading(true);
    try { setLogs(await api.getLogs()); } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const handleDelete = async (id) => {
    setDelErr('');
    try { await api.deleteLog(id); await reload(); } catch(e) { setDelErr(e.message); }
  };

  const sorted = logs.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const months = Array.from(new Set(sorted.map(e=>monthKey(e.date)))).sort().reverse();
  const filtered = sorted.filter(e => {
    if (monthFilter !== 'all' && monthKey(e.date) !== monthFilter) return false;
    if (search && !`${e.topic} ${e.notes}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const monthLogs = logs.filter(e=>monthKey(e.date)===thisMonth);
  const totalHours = Math.round(monthLogs.reduce((s,e)=>s+(e.minutes||0),0)/60*10)/10;
  const avgConf = monthLogs.length ? Math.round(monthLogs.reduce((s,e)=>s+(e.confidence||0),0)/monthLogs.length*10)/10 : '—';
  const topicsThisMonth = Array.from(new Set(monthLogs.map(e=>e.topic)));
  const today = todayKey();
  const todaysEntry = logs.find(e=>e.date===today);

  if (loading) return <div style={{padding:40,textAlign:'center',color:C.muted}}>Loading…</div>;

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      {/* Header */}
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
        <div>
          <h2 className="serif" style={{fontSize:24,marginBottom:6}}>Welcome back, {user.name}</h2>
          <Badge categoryId={user.category} categories={categories} />
        </div>
        {!showForm && !editEntry && (
          <Btn color={cat.color} onClick={()=>setShowForm(true)}>
            {todaysEntry ? 'Edit today' : '+ Log today'}
          </Btn>
        )}
      </div>

      <Alert msg={delErr} />

      {/* Log form */}
      {(showForm && !editEntry) && (
        <LogForm
          existing={todaysEntry}
          category={user.category}
          color={cat.color}
          onSaved={()=>{ reload(); setShowForm(false); }}
          onCancel={()=>setShowForm(false)}
        />
      )}
      {editEntry && (
        <LogForm
          existing={editEntry}
          category={user.category}
          color={cat.color}
          onSaved={()=>{ reload(); setEditEntry(null); }}
          onCancel={()=>setEditEntry(null)}
        />
      )}

      {/* Growth rings + stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:16}}>
        <Card>
          <h3 className="serif" style={{fontSize:17,marginBottom:16}}>Growth rings</h3>
          <GrowthRings logs={logs} color={cat.color} />
        </Card>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <Card>
            <h3 className="serif" style={{fontSize:17,marginBottom:12}}>
              {monthLabel(thisMonth)}
            </h3>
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
                    <span key={t} style={{fontSize:12,borderRadius:999,padding:'3px 10px',backgroundColor:hexRgba(cat.color,0.1),color:cat.color}}>{t}</span>
                  ))}
                </div>
              </>
            )}
            {monthLogs.length===0 && <p style={{fontSize:14,color:C.muted}}>No entries yet this month. Start logging!</p>}
          </Card>
        </div>
      </div>

      {/* Log history */}
      <Card>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12,marginBottom:16}}>
          <h3 className="serif" style={{fontSize:17}}>Log history</h3>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <input
              value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search topics / notes…"
              style={{padding:'6px 12px',border:`1.5px solid ${C.border}`,borderRadius:10,fontSize:13,width:200}}
            />
            <select value={monthFilter} onChange={e=>setMonthFilter(e.target.value)} style={{
              padding:'6px 10px',border:`1.5px solid ${C.border}`,borderRadius:10,fontSize:13,
            }}>
              <option value="all">All months</option>
              {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
          </div>
        </div>
        <div style={{maxHeight:480,overflowY:'auto'}}>
          {filtered.length===0 && <p style={{color:C.muted,fontSize:14}}>No entries found.</p>}
          {filtered.map(e=>(
            <LogRow
              key={e.id} entry={e} color={cat.color}
              onEdit={entry=>{ setShowForm(false); setEditEntry(entry); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
