import React, { useState, useEffect } from 'react';
import { api } from './api.js';
import { C, Card, Input, Btn, Alert, hexRgba } from './ui.jsx';

function formatDateLong(ds) {
  return new Date(ds + 'T00:00:00').toLocaleDateString('en-US', {
    weekday:'long', month:'long', day:'numeric', year:'numeric',
  });
}

export default function LogForm({ existing, category, color, onSaved, onCancel }) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(existing?.date || today);
  const [topic, setTopic] = useState(existing?.topic || '');
  const [minutes, setMinutes] = useState(existing?.minutes ?? 45);
  const [confidence, setConfidence] = useState(existing?.confidence ?? 3);
  const [notes, setNotes] = useState(existing?.notes || '');
  const [resource, setResource] = useState(existing?.resource || '');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const submit = async () => {
    setErr(''); setOk('');
    if (!topic.trim() || !notes.trim()) return setErr('Topic and notes are required');
    setLoading(true);
    try {
      const payload = { date, topic: topic.trim(), minutes: Number(minutes), confidence, notes: notes.trim(), resource: resource.trim() };
      if (existing) {
        await api.updateLog(existing.id, payload);
        setOk('Log updated ✓');
      } else {
        await api.createLog(payload);
        setOk('Log saved ✓');
        setTopic(''); setNotes(''); setResource(''); setDate(today); setMinutes(45); setConfidence(3);
      }
      onSaved?.();
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  const labelStyle = { display:'block', fontSize:11, textTransform:'uppercase', letterSpacing:'0.07em', color:C.muted, marginBottom:5 };
  const inputStyle = { width:'100%', padding:'8px 12px', border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:14, background:'#fff' };

  return (
    <Card>
      <h3 className="serif" style={{fontSize:18,marginBottom:4}}>{existing ? 'Edit log' : "Today's log"}</h3>
      <p style={{fontSize:13,color:C.muted,marginBottom:18}}>{formatDateLong(date)}</p>

      <Alert msg={err} />
      <Alert msg={ok} ok />

      {!existing && (
        <div style={{marginBottom:14}}>
          <label style={labelStyle}>Date</label>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} max={today} style={inputStyle} />
        </div>
      )}

      <div style={{marginBottom:14}}>
        <label style={labelStyle}>What did you work on?</label>
        <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. Playwright fixtures, REST API auth" style={inputStyle} />
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
        <div>
          <label style={labelStyle}>Time spent (min)</label>
          <input type="number" value={minutes} onChange={e=>setMinutes(e.target.value)} min={5} step={5} className="mono" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Confidence (1–5)</label>
          <div style={{display:'flex',alignItems:'center',gap:8,height:38}}>
            {[1,2,3,4,5].map(i => (
              <button key={i} onClick={()=>setConfidence(i)} title={`${i}/5`} style={{
                width:22,height:22,borderRadius:'50%',border:'none',cursor:'pointer',
                backgroundColor: i<=confidence ? color : C.border,
                transition:'background-color 0.15s',
              }} />
            ))}
          </div>
        </div>
      </div>

      <div style={{marginBottom:14}}>
        <label style={labelStyle}>What did you learn? Be specific.</label>
        <textarea
          value={notes} onChange={e=>setNotes(e.target.value)} rows={5}
          placeholder="Concepts covered, what clicked, what confused you, how you'll apply this..."
          style={{...inputStyle, resize:'vertical', lineHeight:1.6}}
        />
      </div>

      <div style={{marginBottom:20}}>
        <label style={labelStyle}>Resource used (optional)</label>
        <input value={resource} onChange={e=>setResource(e.target.value)} placeholder="e.g. Official Playwright docs, Udemy module 7..." style={inputStyle} />
      </div>

      <div style={{display:'flex',gap:10}}>
        <Btn onClick={submit} disabled={loading} color={color}>
          {loading ? 'Saving…' : existing ? 'Update log' : 'Save log'}
        </Btn>
        {onCancel && <Btn onClick={onCancel} outline color={C.muted}>Cancel</Btn>}
      </div>
    </Card>
  );
}
