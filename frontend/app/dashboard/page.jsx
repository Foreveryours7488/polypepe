
'use client';
import { useEffect, useState } from 'react';
export default function Dashboard() {
  const [user, setUser] = useState(null);
  useEffect(()=>{ const u = localStorage.getItem('user'); if (u) setUser(JSON.parse(u)); },[]);
  const mine = async () => {
    const token = localStorage.getItem('token');
    if (!token) { alert('Connect wallet first'); return; }
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/mine`, { method:'POST', headers:{ Authorization: `Bearer ${token}` }});
    const d = await res.json();
    if (!d.success) { alert(d.message || 'Not ready'); return; }
    alert(`You mined ${d.reward} POLYPEPE`);
    const updated = { ...user, balance: d.newBalance, nextMineAt: d.nextMineAt };
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
  };
  return (
    <div className="container">
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <h2>Dashboard</h2>
        <div><button className="btn outline" onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href='/'; }}>Disconnect</button></div>
      </header>
      <div className="card" style={{marginBottom:20}}>
        {user ? (<div><p><strong>Wallet:</strong> {user.walletAddress}</p><p><strong>Balance:</strong> {user.balance} POLYPEPE</p><p><strong>Next mine:</strong> {user.nextMineAt ? new Date(user.nextMineAt).toLocaleString() : 'Ready'}</p><div style={{marginTop:12}}><button className="btn" style={{width:'100%'}} onClick={mine}>Mine 20 POLYPEPE</button></div></div>) : (<p>Please connect your wallet from the home page.</p>)}
      </div>
      <div className="card" style={{textAlign:'center',padding:12}}>AdSense Banner Placeholder</div>
    </div>
  );
}
