import {useEffect,useState} from 'react'
import Admin from './Admin'
import {getProducts} from './supabase'
import {SECTIONS,T,CODE,SOCIAL,CONTACT} from './data'

const inSection=(p,s)=>s==='new'?p.isNew:s==='offers'?p.offer:s==='recommended'?p.recommended:p.category===s
const load=()=>{try{return JSON.parse(localStorage.getItem('fav'))||[]}catch{return[]}}

function Card({p,lang,t,fav,toggle}){
 const off=p.price&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0
 const cat=SECTIONS.find(s=>s[0]===p.category)
 return <article className="flex flex-col">
  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-sand">
   <img src={p.image} alt={p.name[lang]} loading="lazy" className="h-full w-full object-cover"/>
   <button onClick={()=>toggle(p.id)} aria-label={t.fav} aria-pressed={fav} className="absolute bottom-2 end-2 h-10 w-10 rounded-full bg-cream text-xl text-gold">{fav?'♥':'♡'}</button>
  </div>
  <p className="mt-2 text-xs opacity-70">{cat?.[lang==='ar'?1:2]}</p>
  <h3 className="font-medium">{p.name[lang]}</h3>
  {p.price!=null&&<p dir="ltr" className="text-start"><b>{p.price} {p.currency}</b> {off>0&&<><s className="opacity-50">{p.oldPrice}</s> <span className="text-gold">-{off}%</span></>}</p>}
  <a href={p.url} target="_blank" rel="sponsored noopener noreferrer" className="mt-auto block rounded-full bg-ink py-2 text-center text-sm text-cream">{t.view}</a>
 </article>
}

export default function App(){
 const[lang,setLang]=useState('ar'),[q,setQ]=useState(''),[hash,setHash]=useState(location.hash)
 const[favs,setFavs]=useState(load),[sort,setSort]=useState(''),[disc,setDisc]=useState(false),[only,setOnly]=useState(false)
 const[PRODUCTS,setProducts]=useState([]),[status,setStatus]=useState('load')
 useEffect(()=>{getProducts().then(d=>{setProducts(d);setStatus('ok')}).catch(()=>setStatus('error'))},[])
 const t=T[lang],n=lang==='ar'?1:2
 const page=SECTIONS.find(s=>'#'+s[0]===hash)
 useEffect(()=>{const f=()=>{setHash(location.hash);setSort('');setDisc(false);setOnly(false);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang])
 const toggle=id=>{const x=favs.includes(id)?favs.filter(i=>i!==id):[...favs,id];setFavs(x);try{localStorage.setItem('fav',JSON.stringify(x))}catch{}}
 const found=PRODUCTS.filter(p=>(p.name.ar+' '+p.name.en).toLowerCase().includes(q.trim().toLowerCase()))
 const grid=list=>list.length?<div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map(p=><Card key={p.id} {...{p,lang,t,toggle}} fav={favs.includes(p.id)}/>)}</div>:<p className="rounded-2xl border border-dashed border-sand p-6 text-center opacity-70">{t.empty}</p>

 let list=page?found.filter(p=>inSection(p,page[0])&&(!disc||p.oldPrice>p.price)&&(!only||favs.includes(p.id))):[]
 if(sort)list=[...list].sort((a,b)=>a.price==null?1:b.price==null?-1:(a.price-b.price)*(sort==='low'?1:-1))

 return <>
  <header className="sticky top-0 z-10 border-b border-sand bg-cream">
   <div className="mx-auto max-w-6xl p-3">
    <div className="flex items-center justify-between">
     <a href="#" className="font-display text-2xl font-bold tracking-widest" dir="ltr">BAILSANA</a>
     <button onClick={()=>setLang(lang==='ar'?'en':'ar')} className="rounded-full border border-gold px-4 py-1">{t.other}</button>
    </div>
    <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={t.search} aria-label={t.search} className="mt-2 w-full rounded-full bg-beige px-4 py-2"/>
    <nav className="mt-2 flex gap-4 overflow-x-auto whitespace-nowrap text-sm">
     <a href="#">{t.home}</a>{SECTIONS.map(s=><a key={s[0]} href={'#'+s[0]} className={page===s?'border-b-2 border-gold font-bold':''}>{s[n]}</a>)}
    </nav>
   </div>
  </header>
  <main className="mx-auto max-w-6xl p-4">
   {status!=='ok'&&hash!=='#admin'&&<p role="status" className="mb-3 text-center">{status==='load'?(lang==='ar'?'جارٍ تحميل المنتجات…':'Loading products…'):(lang==='ar'?'تعذر تحميل المنتجات. أعيدي تحديث الصفحة.':'Could not load products. Refresh the page.')}</p>}
   {hash==='#admin'?<Admin lang={lang}/>:page?<>
    <h1 className="my-4 font-display text-3xl">{page[n]}</h1>
    <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
     <select value={sort} onChange={e=>setSort(e.target.value)} aria-label={t.sort} className="rounded-full bg-beige px-3 py-2"><option value="">{t.def}</option><option value="low">{t.low}</option><option value="high">{t.high}</option></select>
     <label><input type="checkbox" checked={disc} onChange={e=>setDisc(e.target.checked)}/> {t.disc}</label>
     <label><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> {t.favOnly}</label>
    </div>{grid(list)}
   </>:q?grid(found):<>
    <section className="rounded-b-3xl rounded-t-[10rem] bg-beige px-6 py-16 text-center">
     <h1 className="font-display text-4xl font-bold md:text-6xl">{t.hero}</h1>
     <p className="my-3">{t.sub}</p>
     <a href="#recommended" className="inline-block rounded-full bg-ink px-6 py-3 text-cream">{t.shop}</a>
     <p className="mt-4 text-sm">{t.code}: <b dir="ltr" className="select-all text-gold">{CODE}</b></p>
    </section>
    {SECTIONS.map(s=><section key={s[0]} className="mt-10">
     <div className="mb-3 flex items-baseline justify-between"><h2 className="font-display text-2xl">{s[n]}</h2><a href={'#'+s[0]} className="text-sm text-gold">{t.all}</a></div>
     {grid(PRODUCTS.filter(p=>inSection(p,s[0])).slice(0,4))}
    </section>)}
   </>}
  </main>
  <footer className="mt-12 bg-ink p-6 text-center text-sm text-cream">
   <p className="font-display text-xl" dir="ltr">BAILSANA</p>
   <p className="mx-auto my-3 max-w-xl">{t.note}</p>
   {Object.entries(SOCIAL).map(([k,u])=><a key={k} href={u} target="_blank" rel="noopener noreferrer" className="mx-2 underline">{k}</a>)}
   {CONTACT&&<p>{CONTACT}</p>}
  </footer>
 </>
}
