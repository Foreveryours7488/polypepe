
'use client';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
const fetcher = (url)=> fetch(url, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(r=>r.json());
export default function Admin() {
  const [page, setPage] = useState(1);
  const { data } = useSWR(`${process.env.NEXT_PUBLIC_API}/admin/users?page=${page}&per=50`, fetcher);
  const [editing, setEditing] = useState(null);
  const updateUser = async (payload) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/admin/user/update`, {
      method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(payload)
    });
    const d = await res.json();
    if (d.success) { alert('Updated'); window.location.reload(); } else alert('Failed');
  };
  return (
    <div className="container">
      <h2>Admin Panel</h2>
      {!data && <p>Loading...</p>}
      {data && (<><p>Total users: {data.total}</p><table style={{width:'100%',borderCollapse:'collapse'}}><thead><tr><th>Wallet</th><th>Balance</th><th>NextMine</th><th>Actions</th></tr></thead><tbody>{data.users.map(u=>(
        <tr key={u.walletAddress} style={{borderTop:'1px solid rgba(255,255,255,0.03)'}}><td style={{padding:8}}>{u.walletAddress}</td><td style={{padding:8}}>{u.balance}</td><td style={{padding:8}}>{new Date(u.nextMineAt).toLocaleString()}</td><td style={{padding:8}}><button className="btn" onClick={()=>setEditing(u)}>Edit</button></td></tr>
      ))}</tbody></table></>)}
      {editing && (<div className="card" style={{marginTop:12}}><h3>Edit {editing.walletAddress}</h3><label>Balance</label><input defaultValue={editing.balance} id="bal" style={{display:'block',margin:'8px 0',padding:8}}/><label>NextMineAt (ISO)</label><input defaultValue={editing.nextMineAt} id="nma" style={{display:'block',margin:'8px 0',padding:8}}/><label>Ban?</label><select id="ban" defaultValue={editing.banned ? 'true' : 'false'}><option value="false">No</option><option value="true">Yes</option></select><div style={{marginTop:8}}><button className="btn" onClick={()=> updateUser({ walletAddress: editing.walletAddress, balance: document.getElementById('bal').value, nextMineAt: document.getElementById('nma').value, banned: document.getElementById('ban').value === 'true' })}>Save</button><button className="outline" onClick={()=>setEditing(null)} style={{marginLeft:8}}>Cancel</button></div></div>)}
    </div>
  );
}
