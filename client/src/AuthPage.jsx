import React, { useState, useEffect } from 'react';
import { Leaf } from 'lucide-react';
import { api } from './api.js';
import { C, Input, Select, Btn, Alert, hexRgba } from './ui.jsx';

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.categories().then(cats => {
      setCategories(cats);
      if (cats.length) setCategory(cats[0].id);
    }).catch(() => {});
  }, []);

  const submit = async () => {
    setErr('');
    if (!name.trim() || !pin.trim()) return setErr('Name and PIN required');
    setLoading(true);
    try {
      const res = mode === 'login'
        ? await api.login(name.trim(), pin)
        : await api.register(name.trim(), pin, category);
      api.setSession(res.token, res.user);
      onAuth(res.user);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const catOptions = categories.map(c => ({ value: c.id, label: c.name }));

  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:8,marginBottom:8}}>
            <Leaf size={28} color="#6E8C5A" />
            <span className="serif" style={{fontSize:28}}>Canopy</span>
          </div>
          <p style={{fontSize:14,color:C.muted}}>Your daily learning logbook</p>
        </div>

        <div style={{backgroundColor:C.surface,borderRadius:20,padding:28,boxShadow:'0 2px 16px rgba(0,0,0,0.06)'}}>
          <div style={{display:'flex',marginBottom:24,borderRadius:10,overflow:'hidden',border:`1.5px solid ${C.border}`}}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setErr(''); }} style={{
                flex:1,padding:'9px 0',fontSize:13,fontWeight:500,border:'none',cursor:'pointer',
                backgroundColor: mode===m ? C.ink : 'transparent',
                color: mode===m ? '#fff' : C.muted,
                transition:'all 0.15s',
              }}>{m === 'login' ? 'Sign in' : 'Register'}</button>
            ))}
          </div>

          <Alert msg={err} />

          <Input label="Your name" value={name} onChange={setName} placeholder="e.g. Aditi Sharma" />
          <Input label="PIN (4+ digits)" value={pin} onChange={setPin} placeholder="••••" type="password" />
          {mode === 'register' && catOptions.length > 0 && (
            <Select label="Your learning track" value={category} onChange={setCategory} options={catOptions} />
          )}

          <Btn onClick={submit} disabled={loading} color="#6E8C5A" style={{width:'100%'}}>
            <span style={{display:'block',width:'100%',textAlign:'center'}}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </span>
          </Btn>

          {mode === 'login' && (
            <p style={{fontSize:12,color:C.muted,marginTop:14,textAlign:'center',lineHeight:1.6}}>
              Admin login: name <strong>Admin</strong>, PIN <strong>admin123</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
