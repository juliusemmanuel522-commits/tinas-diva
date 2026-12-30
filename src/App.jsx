import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { ShoppingBag, Menu, X, Search, Instagram, Music2, MessageCircle, Plus, Minus, Trash2, LockKeyhole, LogOut, Package, LayoutDashboard, ArrowUpRight } from 'lucide-react';

const CATEGORIES = ['All', 'Clothing', 'Footwear', 'Bags', 'Jewellery', 'Accessories'];
const WA = '2349131325329';
const money = n => new Intl.NumberFormat('en-NG', {style:'currency', currency:'NGN', maximumFractionDigits:0}).format(Number(n || 0));
const demoProducts = [
  {id:'d1',name:'The Statement Edit',category:'Clothing',price:38500,description:'An effortlessly elegant wardrobe statement.',image_url:'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900',featured:true},
  {id:'d2',name:'The Everyday Heel',category:'Footwear',price:42000,description:'A refined finish for day-to-evening dressing.',image_url:'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900',featured:true},
  {id:'d3',name:'The Signature Bag',category:'Bags',price:55000,description:'A timeless companion for every occasion.',image_url:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900',featured:true},
  {id:'d4',name:'Golden Hour Set',category:'Jewellery',price:18500,description:'Delicate details with a confident presence.',image_url:'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=900',featured:true},
  {id:'d5',name:'Modern Muse Shades',category:'Accessories',price:15000,description:'The finishing touch to your signature look.',image_url:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900',featured:false},
  {id:'d6',name:'The Occasion Dress',category:'Clothing',price:62000,description:'Designed to make an entrance.',image_url:'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900',featured:false}
];

export default function App(){
  const [products,setProducts]=useState(demoProducts), [category,setCategory]=useState('All');
  const [cart,setCart]=useState([]), [search,setSearch]=useState(''), [drawer,setDrawer]=useState(false);
  const [adminOpen,setAdminOpen]=useState(false), [session,setSession]=useState(null), [loading,setLoading]=useState(false);
  const [email,setEmail]=useState(''), [password,setPassword]=useState(''), [notice,setNotice]=useState('');
  const [form,setForm]=useState({name:'',category:'Clothing',price:'',description:'',image_url:'',stock:'1',featured:false}); const [imageFile,setImageFile]=useState(null);
  const [editing,setEditing]=useState(null), [orders,setOrders]=useState([]);

  useEffect(()=>{
    if(!supabase) return;
    supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false})
      .then(({data,error})=>{if(!error && data) setProducts(data);});
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{if(session && supabase){supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(50).then(({data})=>setOrders(data||[]));}},[session]);

  const shown=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&(`${p.name} ${p.category} ${p.description||''}`).toLowerCase().includes(search.toLowerCase())),[products,category,search]);
  const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
  const add=p=>setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...old,{...p,qty:1}];});
  const updateQty=(id,d)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0));
  const whatsappOrder=()=>{
    const lines=cart.map(p=>`${p.name} (${p.category}) x${p.qty} — ${money(p.price*p.qty)}`).join('\n');
    const msg=`Hello Tina's Diva, I'd like to place an order:\n\n${lines}\n\nTotal: ${money(total)}\n\nPlease confirm availability and nationwide delivery details.`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank');
  };
  const login=async e=>{e.preventDefault();if(!supabase){setNotice('Connect the free Supabase project first. Follow SETUP.md in the project folder.');return;}setLoading(true);const {error}=await supabase.auth.signInWithPassword({email,password});setLoading(false);setNotice(error?.message||'Signed in.');};
  const saveProduct=async e=>{
    e.preventDefault(); if(!supabase){setNotice('Connect Supabase first to save products securely.');return;}
    setLoading(true);
    let imageUrl=form.image_url;
    if(imageFile){const ext=(imageFile.name.split('.').pop()||'jpg').toLowerCase();const filePath=`${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;const uploaded=await supabase.storage.from('product-images').upload(filePath,imageFile,{upsert:false});if(uploaded.error){setLoading(false);setNotice(uploaded.error.message);return;}imageUrl=supabase.storage.from('product-images').getPublicUrl(filePath).data.publicUrl;}
    const payload={...form,image_url:imageUrl,price:Number(form.price),stock:Number(form.stock),active:true};
    const result=editing
      ? await supabase.from('products').update(payload).eq('id',editing)
      : await supabase.from('products').insert(payload);
    setLoading(false);
    if(result.error){setNotice(result.error.message);return;}
    const {data}=await supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false});
    setProducts(data||[]);setForm({name:'',category:'Clothing',price:'',description:'',image_url:'',stock:'1',featured:false});setImageFile(null);setEditing(null);setNotice('Product saved and published.');
  };
  const removeProduct=async id=>{if(!supabase)return;const {error}=await supabase.from('products').update({active:false}).eq('id',id);if(!error)setProducts(p=>p.filter(x=>x.id!==id));};
  const signout=async()=>{await supabase?.auth.signOut();setSession(null);};

  return <div>
    <div className="announcement">A considered edit of fashion, footwear & finishing touches <span>— Nationwide delivery across Nigeria</span></div>
    <header className="header">
      <button className="icon-btn mobile-menu" onClick={()=>setDrawer(!drawer)} aria-label="Menu">{drawer?<X/>:<Menu/>}</button>
      <a className="brand" href="#home"><img src="/tinas-diva-logo.jpg"/><span>TINA'S DIVA<small>FASHION. ELEGANCE. CONFIDENCE.</small></span></a>
      <nav className={drawer?'nav open':'nav'}>{['Home','Clothing','Footwear','Bags','Jewellery','Accessories'].map(x=><a key={x} href={x==='Home'?'#home':`#shop`} onClick={()=>{setCategory(x==='Home'?'All':x);setDrawer(false);}}>{x}</a>)}</nav>
      <div className="header-actions"><button className="icon-btn" onClick={()=>document.getElementById('search')?.focus()} aria-label="Search"><Search/></button><button className="icon-btn bag-btn" onClick={()=>setDrawer('cart')} aria-label="Shopping bag"><ShoppingBag/><i>{cart.reduce((s,p)=>s+p.qty,0)}</i></button></div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy"><p className="eyebrow">THE TINA'S DIVA EDIT</p><h1>Style is a way<br/>to <em>express</em> yourself.</h1><p className="hero-sub">Discover pieces that celebrate your individuality — from considered essentials to the details that make the look.</p><a href="#shop" className="button light">Explore the collection <ArrowUpRight size={16}/></a><div className="hero-note">FASHION. ELEGANCE. CONFIDENCE.</div></div>
        <div className="hero-image"><div className="hero-image-label">THE NEW<br/><b>SEASON</b><br/>COLLECTION</div></div>
      </section>

      <section className="intro section"><p className="eyebrow">A SIGNATURE IN EVERY DETAIL</p><h2>Elegance, <em>made personal.</em></h2><p>Tina's Diva brings together fashion, footwear, bags, jewellery and accessories for those who believe confidence is always in style.</p></section>

      <section className="category-strip section"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Shop by category</h2></div><span>01 — 05</span></div><div className="category-grid">
        {['Clothing','Footwear','Bags','Jewellery','Accessories'].map((c,i)=><button className={`category-tile tile-${i}`} key={c} onClick={()=>{setCategory(c);document.getElementById('shop').scrollIntoView({behavior:'smooth'});}}><span>{String(i+1).padStart(2,'0')}</span><b>{c}</b><small>DISCOVER <ArrowUpRight size={13}/></small></button>)}
      </div></section>

      <section className="shop section" id="shop"><div className="section-heading"><div><p className="eyebrow">THE COLLECTION</p><h2>Find your <em>signature.</em></h2></div><label className="searchbox"><Search size={17}/><input id="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search the collection"/></label></div>
        <div className="filters">{CATEGORIES.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{shown.map(p=><article className="product" key={p.id}><div className="product-image"><img src={p.image_url||'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900'} alt={p.name}/>{p.featured&&<span className="tag">EDITOR'S PICK</span>}<button onClick={()=>add(p)} className="quick-add">ADD TO BAG <Plus size={14}/></button></div><div className="product-info"><div><p>{p.category}</p><h3>{p.name}</h3></div><b>{money(p.price)}</b></div></article>)}</div>
        {shown.length===0&&<div className="empty">No products in this selection yet. Please check back soon.</div>}
        <p className="demo-note">Product photographs and sample listings are placeholders for the design preview. Christianah can replace them from her private dashboard after setup.</p>
      </section>

      <section className="brand-story"><div className="story-image"></div><div className="story-copy"><p className="eyebrow">MORE THAN WHAT YOU WEAR</p><h2>Own your look.<br/><em>Own your moment.</em></h2><p>We believe the right piece does more than complete an outfit — it helps you show up as yourself. Explore a world of thoughtful style, selected for every version of you.</p><a className="text-link" href="#shop">DISCOVER TINA'S DIVA <ArrowUpRight size={15}/></a></div></section>

      <section className="promise section"><p className="eyebrow">THE TINA'S DIVA PROMISE</p><h2>Considered style.<br/><em>Personal confidence.</em></h2><div className="promise-grid"><div><b>01</b><h3>Curated selection</h3><p>Fashion and finishing touches brought together in one destination.</p></div><div><b>02</b><h3>Nationwide delivery</h3><p>Shop from anywhere in Nigeria. Delivery details are confirmed when you order.</p></div><div><b>03</b><h3>Personal service</h3><p>Speak with our team directly for product enquiries and order assistance.</p></div></div></section>

      <section className="newsletter"><p className="eyebrow">STAY IN THE KNOW</p><h2>A little more <em>inspiration.</em></h2><p>Follow the latest arrivals, styling moments and updates from Tina's Diva.</p><a href="https://www.tiktok.com/@tinas_diva?_r=1&_t=ZS-9CdwlmfQlin" target="_blank" rel="noreferrer" className="button dark"><Music2 size={16}/> Follow on TikTok</a></section>
    </main>

    <footer className="footer"><div className="footer-top"><div className="footer-brand"><img src="/tinas-diva-logo.jpg"/><div><b>TINA'S DIVA</b><small>FASHION. ELEGANCE. CONFIDENCE.</small></div></div><p>Style that speaks<br/>before you do.</p><a className="button outline" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Chat with us</a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Tina's Diva. All rights reserved.</span><span>NGN ₦ · Nationwide delivery</span><button onClick={()=>setAdminOpen(true)} className="admin-link"><LockKeyhole size={13}/> Owner access</button><a href="https://www.tiktok.com/@tinas_diva?_r=1&_t=ZS-9CdwlmfQlin" target="_blank" rel="noreferrer"><Music2 size={15}/> TikTok</a></div></footer>

    {drawer==='cart'&&<div className="overlay" onClick={()=>setDrawer(false)}><aside className="cart-panel" onClick={e=>e.stopPropagation()}><div className="panel-head"><h2>Your shopping bag</h2><button className="icon-btn" onClick={()=>setDrawer(false)}><X/></button></div>{cart.length?cart.map(p=><div className="cart-row" key={p.id}><img src={p.image_url}/><div className="cart-details"><b>{p.name}</b><small>{money(p.price)}</small><div className="qty"><button onClick={()=>updateQty(p.id,-1)}><Minus size={13}/></button>{p.qty}<button onClick={()=>updateQty(p.id,1)}><Plus size={13}/></button></div></div><button className="icon-btn" onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}><Trash2 size={16}/></button></div>):<p className="empty">Your bag is waiting for something beautiful.</p>}<div className="cart-total"><span>Subtotal</span><b>{money(total)}</b></div><p className="delivery-note">Nationwide delivery. Delivery fee and timing will be confirmed via WhatsApp.</p><button disabled={!cart.length} className="button dark full" onClick={whatsappOrder}>Continue order on WhatsApp <ArrowUpRight size={16}/></button></aside></div>}

    {adminOpen&&<div className="overlay" onClick={()=>setAdminOpen(false)}><aside className="admin-panel" onClick={e=>e.stopPropagation()}><div className="panel-head"><div><p className="eyebrow">PRIVATE AREA</p><h2>Owner dashboard</h2></div><button className="icon-btn" onClick={()=>setAdminOpen(false)}><X/></button></div>
      {!session?<form className="login-form" onSubmit={login}><LockKeyhole/><h3>Administrator sign in</h3><p>Access is restricted to the authorised Tina's Diva owner account.</p><input type="email" required placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/><button className="button dark full" disabled={loading}>{loading?'Please wait…':'Sign in securely'}</button></form>:
      <div className="dashboard"><div className="dash-head"><span><LayoutDashboard size={17}/> Product management</span><button onClick={signout}><LogOut size={14}/> Sign out</button></div><form className="product-form" onSubmit={saveProduct}><h3>{editing?'Edit product':'Add a product'}</h3><input required placeholder="Product name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATEGORIES.slice(1).map(c=><option>{c}</option>)}</select><div className="form-row"><input required type="number" min="0" placeholder="Price (₦)" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/><input type="number" min="0" placeholder="Stock quantity" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></div><label className="upload-label">Product photograph <input type="file" accept="image/*" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></label><small className="upload-hint">Choose a photo from the phone or computer. Or paste an existing image URL below.</small><input type="url" placeholder="Optional image URL" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/><textarea placeholder="Product description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><label className="check"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> Feature on homepage</label><button className="button dark full" disabled={loading}>{editing?'Save changes':'Publish product'}</button></form>
      <h3 className="dash-section-title">Live catalogue ({products.length})</h3>{products.map(p=><div className="manage-row" key={p.id}><img src={p.image_url}/><div><b>{p.name}</b><small>{p.category} · {money(p.price)}</small></div><button onClick={()=>{setEditing(p.id);setForm({name:p.name,category:p.category,price:p.price,description:p.description||'',image_url:p.image_url||'',stock:p.stock||0,featured:!!p.featured});setImageFile(null);}} className="mini-btn">Edit</button><button onClick={()=>removeProduct(p.id)} className="mini-btn danger">Remove</button></div>)}<h3 className="dash-section-title">Recent orders ({orders.length})</h3>{orders.map(o=><div className="order-row"><Package size={16}/><span>{o.customer_name||'Customer'} · {money(o.total)} · {o.status||'New'}</span></div>)}</div>}
      {notice&&<p className="notice">{notice}</p>}<p className="security-note">Never share the owner password. Keep the Supabase service-role key private; it must never be placed in this website.</p>
    </aside></div>}
  </div>;
}
