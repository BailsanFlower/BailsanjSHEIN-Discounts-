import {useEffect,useState} from 'react'
import {supabase} from './supabase'
const W={ar:{title:'دخول المالكة',email:'البريد الإلكتروني',pass:'كلمة المرور',in:'دخول',out:'خروج',bad:'تعذر الدخول. تحققي من البريد وكلمة المرور.',no:'هذا الحساب ليس مديراً.',yes:'تم تسجيل الدخول. إدارة المنتجات تأتي في المرحلة التالية.',off:'قاعدة البيانات غير مربوطة بعد.',wait:'لحظة…'},
en:{title:'Owner sign in',email:'Email',pass:'Password',in:'Sign in',out:'Sign out',bad:'Could not sign in. Check your email and password.',no:'This account is not an administrator.',yes:'You are signed in. Product management comes in the next stage.',off:'The database is not connected yet.',wait:'One moment…'}}
export default function Admin({lang}){
 const t=W[lang],[user,setUser]=useState(null),[ok,setOk]=useState(null),[email,setEmail]=useState(''),[pass,setPass]=useState(''),[err,setErr]=useState(false),[busy,setBusy]=useState(false)
 useEffect(()=>{if(!supabase)return;const{data}=supabase.auth.onAuthStateChange((_,s)=>setUser(s?.user??null));return()=>data.subscription.unsubscribe()},[])
 useEffect(()=>{setOk(null);if(user)supabase.rpc('is_admin').then(r=>setOk(r.data===true))},[user?.id])
 const login=async e=>{e.preventDefault();setBusy(true);setErr(false);const{error}=await supabase.auth.signInWithPassword({email,password:pass});setErr(!!error);setBusy(false)}
 const box='w-full rounded-full bg-beige px-4 py-3'
 return <div className="mx-auto max-w-sm py-8 text-center">
  <h1 className="mb-4 font-display text-3xl">{t.title}</h1>
  {!supabase?<p>{t.off}</p>:user?<>
   <p className="mb-4">{ok===null?t.wait:ok?t.yes:t.no}</p>
   <button onClick={()=>supabase.auth.signOut()} className="rounded-full border border-gold px-6 py-2">{t.out}</button>
  </>:<form onSubmit={login} className="space-y-3">
   <input className={box} type="email" required placeholder={t.email} value={email} onChange={e=>setEmail(e.target.value)}/>
   <input className={box} type="password" required placeholder={t.pass} value={pass} onChange={e=>setPass(e.target.value)}/>
   <button disabled={busy} className="w-full rounded-full bg-ink py-3 text-cream disabled:opacity-50">{busy?t.wait:t.in}</button>
   {err&&<p role="alert">{t.bad}</p>}
  </form>}
 </div>
}
