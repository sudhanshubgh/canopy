export const C = {
  bg: '#EFF2EA',
  surface: '#FBFAF3',
  surfaceMuted: '#F2F0E6',
  border: '#E4E1D3',
  ink: '#20342A',
  text: '#2B2D26',
  muted: '#6B6A5F',
};

export function hexRgba(hex, a) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
}

export function Badge({ categoryId, categories }) {
  const cat = categories.find(c => c.id === categoryId);
  if (!cat) return null;
  return (
    <span style={{
      display:'inline-flex',alignItems:'center',gap:6,
      borderRadius:999,padding:'3px 10px',fontSize:12,fontWeight:500,
      backgroundColor: hexRgba(cat.color, 0.12), color: cat.color,
    }}>
      <span style={{width:6,height:6,borderRadius:'50%',backgroundColor:cat.color}} />
      {cat.name}
    </span>
  );
}

export function Stat({ label, value }) {
  return (
    <div style={{textAlign:'center',borderRadius:12,padding:'10px 8px',backgroundColor:C.surfaceMuted}}>
      <div className="mono" style={{fontSize:20}}>{value}</div>
      <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:'0.07em',marginTop:4,color:C.muted}}>{label}</div>
    </div>
  );
}

export function Btn({ children, onClick, color, outline, small, danger, disabled }) {
  const bg   = danger ? '#B2543A' : color || C.ink;
  const style = {
    display:'inline-flex',alignItems:'center',justifyContent:'center',gap:6,
    padding: small ? '5px 12px' : '9px 18px',
    fontSize: small ? 12 : 14, fontWeight:500,
    border: outline ? `1.5px solid ${bg}` : 'none',
    borderRadius:10, cursor:disabled?'default':'pointer',
    backgroundColor: outline ? 'transparent' : bg,
    color: outline ? bg : '#fff',
    opacity: disabled ? 0.5 : 1,
    transition:'opacity 0.15s',
  };
  return <button style={style} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function Input({ label, value, onChange, placeholder, type='text', required }) {
  return (
    <div style={{marginBottom:14}}>
      {label && <label style={{display:'block',fontSize:12,textTransform:'uppercase',letterSpacing:'0.07em',color:C.muted,marginBottom:5}}>{label}</label>}
      <input
        type={type} value={value} onChange={e=>onChange(e.target.value)}
        placeholder={placeholder} required={required}
        style={{
          width:'100%',padding:'8px 12px',border:`1.5px solid ${C.border}`,borderRadius:10,
          fontSize:14,background:'#fff',
        }}
      />
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <div style={{marginBottom:14}}>
      {label && <label style={{display:'block',fontSize:12,textTransform:'uppercase',letterSpacing:'0.07em',color:C.muted,marginBottom:5}}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)} style={{
        width:'100%',padding:'8px 12px',border:`1.5px solid ${C.border}`,borderRadius:10,
        fontSize:14,background:'#fff',
      }}>
        {options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function Card({ children, style }) {
  return (
    <div style={{backgroundColor:C.surface,borderRadius:16,padding:20,...style}}>
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{display:'flex',justifyContent:'center',padding:40}}>
      <div style={{width:32,height:32,border:`3px solid ${C.border}`,borderTopColor:C.ink,borderRadius:'50%',animation:'spin 0.8s linear infinite'}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export function Alert({ msg, ok }) {
  if (!msg) return null;
  return (
    <div style={{
      padding:'10px 14px',borderRadius:10,marginBottom:12,fontSize:13,
      backgroundColor: ok ? hexRgba('#6E8C5A',0.1) : hexRgba('#B2543A',0.1),
      color: ok ? '#3B6B42' : '#8B3320', border:`1px solid ${ok ? hexRgba('#6E8C5A',0.3) : hexRgba('#B2543A',0.3)}`,
    }}>{msg}</div>
  );
}
