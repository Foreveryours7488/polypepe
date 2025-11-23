
'use client';
import { useState } from 'react';
export default function Home() {
  const [connecting, setConnecting] = useState(false);
  const connect = async () => {
    if (!window.ethereum) { alert('Install MetaMask'); return; }
    setConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const chain = await window.ethereum.request({ method: 'eth_chainId' });
      const cid = parseInt(chain, 16);
      if (cid !== 1) { alert('Switch to Ethereum Mainnet'); setConnecting(false); return; }
      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/auth/request-message`, {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ address: accounts[0] })
      });
      const d = await res.json();
      if (!d.success) { alert('Auth error'); setConnecting(false); return; }
      const message = d.message;
      const provider = new (await import('ethers')).BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signature = await signer.signMessage(message);
      const res2 = await fetch(`${process.env.NEXT_PUBLIC_API}/auth/verify`, {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ address: accounts[0], signature })
      });
      const d2 = await res2.json();
      if (!d2.success) { alert(d2.message || 'Verify failed'); setConnecting(false); return; }
      localStorage.setItem('token', d2.token);
      localStorage.setItem('user', JSON.stringify(d2.user));
      window.location.href = '/dashboard';
    } catch(e) { console.error(e); alert('Failed to connect'); setConnecting(false); }
  };
  return (
    <div className="container">
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <h1>POLYPEPE <span style={{color:'var(--accent)'}}>Mining</span></h1>
        <nav><a href="/dashboard" style={{marginRight:12}}>Dashboard</a><a href="/admin">Admin</a></nav>
      </header>
      <section className="card" style={{padding:24,display:'flex',gap:20,alignItems:'center',justifyContent:'space-between'}}>
        <div style={{flex:1}}>
          <h2 style={{fontSize:28, margin:0}}>Mine 20 POLYPEPE every 24 hours — Wallet-only</h2>
          <p style={{color:'var(--muted)'}}>Off-chain POLYPEPE balance stored securely on our servers.</p>
          <div style={{marginTop:16}}><button className="btn" onClick={connect}>{connecting? 'Connecting...':'Connect Wallet (Mainnet)'}</button></div>
        </div>
        <div style={{width:220,textAlign:'center'}}><div style={{width:160,height:160,margin:'auto',borderRadius:20,background:'linear-gradient(90deg,var(--accent),#3b82f6)'}}></div><p style={{color:'var(--muted)'}}>POLYPEPE Mascot</p></div>
      </section>
      <section style={{marginTop:20}} className="card">
        <h3>How it works</h3><ol><li>Connect Ethereum Mainnet wallet (MetaMask)</li><li>Sign message to authenticate</li><li>Click Mine every 24 hours to earn 20 POLYPEPE</li></ol>
      </section>
      <section style={{marginTop:20,textAlign:'center'}}><div style={{display:'inline-block',minWidth:320,minHeight:50,background:'#0b1220',padding:12,borderRadius:8}}>AdSense Banner Placeholder</div></section>
      <footer style={{marginTop:40,color:'var(--muted)'}}>© {new Date().getFullYear()} POLYPEPE — Off-chain token system</footer>
    </div>
  );
}
