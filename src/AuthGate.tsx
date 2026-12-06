import {useEffect,useState} from 'react'
import type {Session} from '@supabase/supabase-js'
import App from './App'
import {supabase} from './lib/supabase'
export type Profile={id:string;full_name:string;email:string|null;role:'super_admin'|'admin';enabled:boolean}
export default function AuthGate(){
 const [session,setSession]=useState<Session|null>(null)
 const [profile,setProfile]=useState<Profile|null>(null)
 const [ready,setReady]=useState(false)
 const [checking,setChecking]=useState(false)
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 useEffect(()=>{
  if(!supabase){setReady(true);return}
  const client=supabase
  let active=true
  client.auth.getSession().then(({data,error})=>{if(active){setSession(data.session);setReady(true);if(error)setError(error.message)}})
  const {data:{subscription}}=client.auth.onAuthStateChange((_event,s)=>{setSession(s);setReady(true)})
  return()=>{active=false;subscription.unsubscribe()}
 },[])
 useEffect(()=>{
  if(!supabase||!session){setProfile(null);setChecking(false);return}
  const client=supabase, id=session.user.id
  let active=true
  setProfile(null);setChecking(true)
  const verify=async()=>{
   const {data,error}=await client.from('profiles').select('id,full_name,email,role,enabled').eq('id',id).maybeSingle()
   if(!active)return
   if(error||!data||!data.enabled||!['super_admin','admin'].includes(data.role)){setProfile(null);setError(error?.message||'Account is not authorized. Contact Super Admin.')}
   else {setProfile(data as Profile);setError('')}
   setChecking(false)
  }
  void verify()
  const interval=setInterval(()=>void verify(),15000)
  return()=>{active=false;clearInterval(interval)}
 },[session?.user.id])
 const signOut=async()=>{if(supabase){const {error}=await supabase.auth.signOut();if(error){setError(error.message);return}}setProfile(null);setSession(null)}
 const login=async(e:React.FormEvent)=>{e.preventDefault();if(!supabase||busy)return;setBusy(true);setError('');try{const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password}); if(error)setError(error.message);else setPassword('')}catch{setError('Connection failed. Try again.')}finally{setBusy(false)}}
 if(ready&&session&&profile&&profile.id===session.user.id)return <App key={profile.id} profile={profile} onSignOut={signOut}/>
 return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#f7f6fb'}}><div className="panel" style={{width:'min(100%,420px)',padding:32}}><h1>SuperMart POS</h1><p>Secure access · V0.3</p>{!supabase?<p>Cloud configuration required. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your hosting settings and redeploy.</p>:!ready||checking?<p>Verifying account…</p>:session?<><p>Access unavailable. Only approved Super Admin and Admin accounts can enter.</p><button className="primary-btn" onClick={()=>void signOut()}>Sign out</button></>:<form onSubmit={login} style={{display:'grid',gap:12}}><label>Email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary-btn" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>}{error&&<p role="alert" className="inline-notice">{error}</p>}</div></main>
}
export function UserManager(){
 const [users,setUsers]=useState<Profile[]>([])
 const [email,setEmail]=useState('')
 const [name,setName]=useState('')
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 const load=async()=>{const r=await supabase!.from('profiles').select('id,full_name,email,role,enabled').order('full_name');if(r.error)setMessage(r.error.message);else setUsers(r.data as Profile[])}
 useEffect(()=>{void load()},[])
 const change=async(e:string,n:string,enabled:boolean)=>{setBusy(true);setMessage('');try{const r=await supabase!.rpc('pos_manage_admin',{p_email:e,p_name:n,p_enabled:enabled});if(r.error)setMessage(r.error.message);else{setMessage('Admin access updated.');await load()}}finally{setBusy(false)}}
 return <section><h1>Users & Roles</h1><div className="panel" style={{padding:24}}><h3>Provision Admin</h3><p>Create and confirm the login in Supabase Authentication first, then enable it here.</p><form onSubmit={e=>{e.preventDefault();void change(email,name,true)}} style={{display:'grid',gap:12}}><label>Admin email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Full name<input required value={name} onChange={e=>setName(e.target.value)}/></label><button className="primary-btn" disabled={busy}>Enable Admin</button></form>{message&&<p role="status">{message}</p>}</div><div className="panel table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Access</th><th>Action</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.enabled?'Enabled':'Disabled'}</td><td>{u.role==='admin'&&u.email&&<button className="outline-btn" disabled={busy} onClick={()=>void change(u.email!,u.full_name,!u.enabled)}>{u.enabled?'Disable':'Enable'}</button>}</td></tr>)}</tbody></table></div></section>
}
