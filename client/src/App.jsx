import React, { useState, useEffect } from 'react';
import { Leaf, LogOut } from 'lucide-react';
import { api } from './api.js';
import { C } from './ui.jsx';
import AuthPage from './AuthPage.jsx';
import LearnerView from './LearnerView.jsx';
import AdminView from './AdminView.jsx';

export default function App() {
  const [user, setUser] = useState(() => api.getUser());
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  const handleAuth = (u) => setUser(u);

  const handleLogout = () => {
    api.clearSession();
    setUser(null);
  };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: C.bg }}>
      <header style={{ borderBottom: `1px solid ${C.border}`, backgroundColor: C.surface, position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Leaf size={22} color="#6E8C5A" />
            <span className="serif" style={{ fontSize: 20 }}>Canopy</span>
            {user.role === 'admin' && (
              <span style={{ fontSize: 11, backgroundColor: '#FFF0D6', color: '#8B6014', borderRadius: 6, padding: '2px 8px', fontWeight: 500 }}>
                Admin
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 13, color: C.muted }}>{user.name}</span>
            <button onClick={handleLogout} title="Sign out" style={{
              display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: C.muted,
              background: 'none', border: 'none', cursor: 'pointer',
            }}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 20px' }}>
        {user.role === 'admin'
          ? <AdminView user={user} categories={categories} />
          : <LearnerView user={user} categories={categories} />
        }
      </main>
    </div>
  );
}
