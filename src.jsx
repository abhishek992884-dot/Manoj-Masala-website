import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowUpRight, Search, Menu, X, Leaf, Sun, Sprout, Heart, MapPin, Clock, Phone, Play, Pause, RotateCcw, Maximize2, Store } from 'lucide-react';
import './style.css';
import './design.css';
import Admin from './Admin.jsx';
import {ShopProvider,useShop} from './backend/ShopContext.jsx';
import {searchableProduct} from './backend/validation.js';
import { LanguageProvider, LanguageSwitcher, useI18n, translate } from './i18n.jsx';
import ArenaAssistant from './ArenaAssistant.jsx';
const imageSrc = name => window.__SPICE_IMAGES__?.[name] || '/images/' + name + '.jpg';
function Anise({
  className = ''
}) {
  return <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">{Array.from({
      length: 8
    }, (_, i) => <g key={i} transform={`rotate(${i * 45} 50 50)`}><path d="M50 48C33 29 41 12 50 4C60 17 66 34 50 48Z" fill="currentColor" /><path d="M50 41V15" stroke="#FDF8F0" strokeWidth="1.5" opacity=".5" /></g>)}<circle cx="50" cy="50" r="7" fill="currentColor" /></svg>;
}
function Cardamom({
  className = ''
}) {
  return <svg className={className} viewBox="0 0 60 100" aria-hidden="true"><path d="M30 4C13 13 5 30 8 60c2 19 11 30 22 36 15-8 24-22 24-43C54 31 44 12 30 4Z" fill="#758047" /><path d="M29 10c-9 29-10 54 1 79m3-78c9 28 12 51 2 77M23 16c-12 24-10 53 0 68" stroke="#b3b87b" strokeWidth="2" fill="none" /></svg>;
}
function Reel({
  reel,
  large = false,
  onExpand
}) {
  const {
    t
  } = useI18n();
  const {shop}=useShop();
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: .25
    });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const t = setInterval(() => setFrame(f => (f + 1) % 3), 4200);
    return () => clearInterval(t);
  }, [playing, visible]);
  const running = playing && visible;
  return <article ref={ref} className={'reel-card ' + (large ? 'reel-large ' : '') + (running ? 'is-playing' : 'is-paused')} style={{
    '--reel-color': reel.color
  }} aria-label={t(reel.name) + t(' animated brand ad')}><img className="reel-bg" src={imageSrc(reel.image)} alt={t(reel.ingredient) + t(' in a rustic bowl')} /><div className="reel-gradient" /><div className="reel-grain" /><div className="reel-progress" aria-hidden="true">{[0, 1, 2].map(n => <span key={n}><i className={n < frame ? 'done' : n === frame ? 'current' : ''} key={n + '-' + frame} style={{
          animationPlayState: running ? 'running' : 'paused'
        }} /></span>)}</div><div className="reel-top"><span className="reel-brand"><Anise />{t(shop.name)}</span><span className="reel-label">{t("BRAND REEL")}</span></div><span className="reel-ingredient">{t(reel.ingredient)}</span><div className="reel-stickers" aria-hidden="true"><Anise /><Cardamom /><span>{t("✦")}</span></div><div className="reel-caption" key={frame}><span>{t(reel.tag)}</span><h3>{t(reel.frames[frame][0])}<br /><em>{t(reel.frames[frame][1])}</em></h3><p>{t(reel.note)}</p><a href="#visit" onClick={() => onExpand?.(null)}>{t("Find your flavour in store ")}<ArrowUpRight size={15} /></a></div><div className="reel-controls"><div><button aria-label={(playing ? t('Pause ') : t('Play ')) + t(reel.name)} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</button><button aria-label={t('Restart ') + t(reel.name)} onClick={() => {
          setFrame(0);
          setPlaying(true);
        }}><RotateCcw size={15} /></button><span>{t("ANIMATED SPICE STORY · ")}{frame + 1}{t("/3")}</span></div>{!large && <button onClick={() => onExpand(reel)} aria-label={t('Expand ') + t(reel.name)}><Maximize2 size={16} /></button>}</div></article>;
}
function App() {
  const {products,reels,shop,error:catalogError,status:catalogStatus}=useShop();
  const shopMapUrl=shop.maps_url;
  const {
    t
  } = useI18n();
  useEffect(()=>{document.title=t(shop.name)+' — '+t('Visit the shop')},[shop,t]);
  const [category, setCategory] = useState('All spices');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [detail, setDetail] = useState(null);
  const [activeReel, setActiveReel] = useState(null);
  const dialogRef = useRef(null);
  const modalOpen = !!(searchOpen || detail || activeReel);
  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => document.body.style.overflow = '';
  }, [modalOpen]);
  useEffect(() => {
    const escape = e => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setDetail(null);
        setActiveReel(null);
        setMenu(false);
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.activeElement;
    const el = dialogRef.current;
    const focusable = () => el?.querySelectorAll('button,a[href],input,select,[tabindex="0"]');
    const t = setTimeout(() => focusable()?.[0]?.focus(), 60);
    const trap = e => {
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0],
        last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', trap);
      prev?.focus();
    };
  }, [modalOpen]);
  useEffect(() => {
    const ob = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        ob.unobserve(e.target);
      }
    }), {
      threshold: .06
    });
    document.querySelectorAll('.reveal').forEach(el => ob.observe(el));
    return () => ob.disconnect();
  }, []);
  const scroll = (id, cat) => {
    if (cat) setCategory(cat);
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  };
  const searchResults=products.filter(p=>searchableProduct(p,translate).includes(query.toLowerCase()));
  const filtered = products.filter(p => category === 'All spices' || p.category === category);
  return <><a className="skip-link" href="#main">{t("Skip to content")}</a><div className="announcement"><span><Anise />{t(" A LITTLE EARTH. A LOT OF FLAVOUR.")}</span><a href="#visit"><Store size={13} />{t(" An in-store experience. Always personal. ")}<ArrowRight size={13} /></a></div><header><div className="nav-wrap"><a className="brand" href="#" aria-label={t("Manoj and Masala home")}><Anise /><span>{t(shop.name)}<small>{t(shop.tagline)}</small></span></a><nav className={menu ? 'nav open' : 'nav'} aria-label={t("Main navigation")}><button onClick={() => scroll('collection')} className="nav-active">{t("Our spices")}</button><button onClick={() => scroll('spice-stories')}>{t("The spice edit ")}<span className="nav-new">{t("WATCH")}</span></button><a href="#story" onClick={() => setMenu(false)}>{t("Our roots")}</a><a href="#visit" onClick={() => setMenu(false)}>{t("Visit the shop")}</a></nav><div className="nav-actions"><button className="search-button" onClick={() => setSearchOpen(true)} aria-label={t("Search spices")}><Search size={20} /></button><a className="nav-visit" href="#visit"><MapPin size={15} />{t(" Find us ")}<ArrowUpRight size={13} /></a><button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label={t("Toggle menu")} aria-expanded={menu}>{menu ? <X /> : <Menu />}</button></div></div><LanguageSwitcher /></header>
 <main id="main">{catalogError&&<p className="catalog-notice" role="status">{catalogError}</p>}{catalogStatus==='preview'&&<p className="catalog-notice" role="status">Sample admin preview · changes are temporary and not saved to Supabase.</p>}<section className="hero"><div className="hero-copy"><div className="eyebrow"><span />{t(" FROM THE SOIL. FOR THE SOUL.")}</div><h1>{t("Pure spices.")}<br />{t("Bold aromas.")}<br /><em>{t("A little closer")}<br />{t("to your roots.")}</em></h1><p>{t("Some flavours deserve to be discovered in person. Explore rich masalas, whole spices, and the little ingredients that make a house feel like home.")}</p><div className="hero-buttons"><a className="button primary" href="#visit"><MapPin size={17} />{t(" Visit our shop ")}<ArrowUpRight size={17} /></a><button className="text-button" onClick={() => scroll('collection')}>{t("Explore our spices ")}<ArrowRight size={16} /></button></div><div className="hero-bottom"><span><Store size={15} />{t(" Exclusively in store")}</span><i /><span>{t("Come for the aroma. Stay for the flavour.")}</span></div></div><div className="hero-visual"><div className="photo-frame"><img className="hero-image" src={imageSrc('hero-spices')} alt={t("Vivid red chilli, golden turmeric and aromatic spices in rustic brass bowls")} /><div className="photo-shade" /><div className="image-note"><span>{t("GOOD FOOD STARTS HERE.")}</span><p>{t("You’ll know it")}<br /><em>{t("by the aroma.")}</em></p></div></div><div className="natural-note"><Leaf size={23} /><span>{t("Honest ingredients.")}<small>{t("EXTRAORDINARY EVERYDAY FLAVOUR.")}</small></span></div><div className="heritage-seal"><svg viewBox="0 0 120 120"><defs><path id="circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs><text><textPath href="#circle" textLength="273">{t("ROOTED IN TRADITION • RICH IN FLAVOUR • ")}</textPath></text></svg><Anise /></div><Anise className="floating-spice spice-one" /><Cardamom className="floating-spice spice-two" /><span className="pepper pepper-one" /><span className="pepper pepper-two" /></div></section>
 <div className="flavour-ribbon" aria-label={t("Our flavour philosophy")}><div>{[0, 1].map(i => <span className="ribbon-group" key={i} aria-hidden={i === 1}><span>{t("SMALL INGREDIENTS. BIG FEELINGS.")}</span><Anise /><span>{t("ROOTED IN INDIAN KITCHENS.")}</span><Anise /><span>{t("COME EXPERIENCE THE AROMA.")}</span><Anise /></span>)}</div></div>
 <section className="reels-section reveal" id="spice-stories"><div className="section-heading"><div><div className="eyebrow"><span />{t(" THE SPICE EDIT · MADE TO MAKE YOU HUNGRY")}</div><h2>{t("Big flavour.")}<br className="mobile-only" /> <em>{t("Little stories.")}</em></h2></div><p>{t("A pinch of inspiration for your feed.")}<br />{t("A whole lot of flavour for your kitchen.")}</p></div><div className="reels-grid">{reels.map(r => <Reel key={r.id} reel={r} onExpand={setActiveReel} />)}</div><div className="reels-footnote"><span><Play size={11} />{t(" Short, looping animated brand ads · No sound needed")}</span><span>{t("Our own spice stories. Not customer testimonials.")}</span></div></section>
 <section id="collection" className="collection-section reveal"><div className="section-heading"><div><div className="eyebrow"><span />{t(" DISCOVER YOUR NEXT KITCHEN FAVOURITE")}</div><h2>{t("Goodness, ")}<em>{t("by the pinch.")}</em></h2></div><a className="section-link" href="#visit">{t("Discover them in store ")}<ArrowUpRight size={17} /></a></div><div className="filter-row"><div className="tabs" role="group" aria-label={t("Filter spices")}>{['All spices', 'Everyday essentials', 'Signature blends', 'Whole spices'].map(c => <button key={c} aria-pressed={category === c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{t(c)}</button>)}</div><span className="collection-note"><Store size={13} />{t(" In-store collection")}</span></div><div className="product-grid">{filtered.length===0&&<p className="empty-collection">{t("No spices in this category yet. Please ask us in store.")}</p>}{filtered.map(p => <article className="product-card" key={p.id}><button className="product-image" onClick={() => setDetail(p)} aria-label={t('Discover ') + t(p.name)}><span className={'product-badge ' + (p.id === 'mirch' ? 'red' : '')}>{t(p.badge)}</span><img src={imageSrc(p.image)} alt={t(p.name) + t(' in a rustic bowl')} loading="lazy" /><span className="view-product"><ArrowUpRight size={18} /></span></button><div className="product-info"><p className="product-eyebrow">{t(p.eyebrow)}</p><button className="product-title" onClick={() => setDetail(p)}>{t(p.name)}</button><p className="product-profile">{t(p.profile)}</p>{!p.available&&<span className="stock-note">{t("Ask us about availability")}</span>}<div className="product-bottom"><span>{t("Discover in store")}</span><button onClick={() => setDetail(p)} aria-label={t('Learn about ') + t(p.name)}><ArrowUpRight size={17} /></button></div></div></article>)}</div><div className="collection-footnote"><Leaf size={15} /><span>{t("Choose your favourites in person. Ask us about pack sizes and today’s availability.")}</span></div></section>
 <section className="story-section reveal" id="story"><div className="story-visual"><img src={imageSrc('whole')} alt={t("A carefully arranged medley of whole cardamom, cinnamon, cloves and pepper")} loading="lazy" /><div className="story-image-label">{t("THE LITTLE THINGS.")}<br /><em>{t("The lasting memories.")}</em></div><Anise className="story-anise" /></div><div className="story-copy"><div className="eyebrow">{t("SOME THINGS SHOULDN’T CHANGE.")}</div><h2>{t("Like the way")}<br />{t("real spices")}<br /><em>{t("make you feel.")}</em></h2><p>{t("The crackle of a tadka. The fragrance of Sunday’s curry. The familiar warmth of a recipe passed down.")}</p><p>{t("We’re making room for a slower, more personal way to discover spices. Come in, explore the aromas, and find the flavours that belong in your kitchen.")}</p><a className="story-link" href="#visit">{t("Let’s meet over masala ")}<ArrowRight size={17} /></a><div className="story-values"><span><Sprout size={20} />{t(" Rooted in tradition")}</span><span><Heart size={19} />{t(" Chosen with care")}</span></div></div></section>
 <section className="visit-section reveal" id="visit"><div className="visit-intro"><div className="eyebrow"><span />{t(" LESS SCROLLING. MORE SMELLING.")}</div><h2>{t("Your next favourite")}<br />{t("flavour is ")}<em>{t("in store.")}</em></h2><p>{t("Walk in with a recipe. Walk out inspired.")}<br />{t("We’d love to help you find your perfect pinch.")}</p><span className="offline-pill"><Store size={15} />{t(" In-store shopping only · No online ordering")}</span></div><div className="visit-card"><div className="visit-card-top"><span className="store-mark"><Store size={26} /></span><span>{t("YOUR NEIGHBOURHOOD SPICE STOP")}</span><Anise /></div><h3>{t(shop.name)}</h3><p className="shop-location-label">{t("Your neighbourhood spice shop · Ludhiana")}</p><div className="contact-row"><MapPin size={19} /><div><h4>{t("Find our shop")}</h4><p>{t(shop.address)}</p><a className="contact-link" href={shopMapUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{t("Open in Google Maps ")}<ArrowUpRight size={14} /></a></div></div><div className="contact-row"><Clock size={19} /><div><h4>{t("Plan your visit")}</h4><p>{t(shop.hours)}</p></div></div><div className="contact-row"><Phone size={18} /><div><h4>{t("Say hello")}</h4><a className="contact-phone" href={"tel:"+shop.phone_e164}>{shop.phone_display}</a></div></div><div className="visit-actions"><a className="button primary" href={shopMapUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><MapPin size={16} />{t(" Find our shop ")}<ArrowUpRight size={16} /></a><a className="button call-button" href={"tel:"+shop.phone_e164}><Phone size={15} />{t(" Call us")}</a></div><p className="map-help">{t("Google Maps opens in a new tab. Call us for landmarks and opening hours.")}</p></div><Anise className="visit-watermark" /></section>
 <section className="closing-note"><Anise /><span>{t("A little earth. A lot of flavour.")}<br /><em>{t("Always better, in person.")}</em></span><Anise /></section></main>
 <ArenaAssistant products={products} shop={shop} />
 <footer><div className="footer-top"><a className="brand" href="#"><Anise /><span>{t(shop.name)}<small>{t(shop.tagline)}</small></span></a><span>{t("Honest ingredients. Unforgettable moments.")}</span><a href="#visit">{t("See you at the shop ")}<ArrowUpRight size={16} /></a></div><div className="footer-bottom"><span>{t("© ")}{new Date().getFullYear()}{" "+t(shop.name)}</span><span>{t(shop.address)}</span><span>{t("Made for the love of good food ")}<Heart size={12} /></span><a className="shop-admin-link" href="#/admin">{t("Shop admin")}</a></div></footer>
 <a className="mobile-visit" href="#visit"><span><MapPin size={17} />{t(" Experience the spices in store")}</span><ArrowUpRight size={19} /></a>
 {searchOpen && <div className="overlay search-overlay" onClick={() => setSearchOpen(false)}><section ref={dialogRef} className="search-modal" role="dialog" aria-modal="true" aria-label={t("Search spices")} onClick={e => e.stopPropagation()}><div className="modal-head"><h2>{t("Find your flavour.")}</h2><button className="icon-button" onClick={() => setSearchOpen(false)} aria-label={t("Close search")}><X /></button></div><div className="search-input"><Search size={21} /><input placeholder={t("Try turmeric, chilli, whole spices…")} value={query} maxLength={120} onChange={e => setQuery(e.target.value.slice(0, 120))} aria-label={t("Search the spice collection")} /></div><div className="search-results">{searchResults.map(p => <button key={p.id} onClick={() => {
            setSearchOpen(false);
            setDetail(p);
            setQuery('');
          }}><img src={imageSrc(p.image)} alt="" /><span><strong>{t(p.name)}</strong><small>{t(p.category)}{t(" · Discover in store")}</small></span><ArrowUpRight size={19} /></button>)}{searchResults.length===0 && <p>{t("No matches yet. Try “turmeric” or “masala”.")}</p>}</div><p className="search-note"><Store size={14} />{t(" A taste of our collection. Visit us for availability.")}</p></section></div>}
 {detail && <div className="overlay detail-overlay" onClick={() => setDetail(null)}><section ref={dialogRef} className="detail-modal" role="dialog" aria-modal="true" aria-label={t(detail.name)} onClick={e => e.stopPropagation()}><button className="detail-close icon-button" onClick={() => setDetail(null)} aria-label={t("Close product")}><X /></button><img src={imageSrc(detail.image)} alt={t(detail.name)} /><div className="detail-info"><div className="eyebrow">{t(detail.eyebrow)}</div><h2>{t(detail.name)}</h2><p>{t(detail.desc)}</p><span className="detail-profile">{t(detail.profile)}</span><div className="recipe-note"><Sun size={20} /><div><strong>{t("A little kitchen inspiration")}</strong><p>{t(detail.use)}</p></div></div><a className="button primary" href="#visit" onClick={() => setDetail(null)}><MapPin size={17} />{t(" Discover in store ")}<ArrowUpRight size={17} /></a><small>{t("Explore pack sizes, aromas, and availability at the shop. No online orders or payments.")}</small></div></section></div>}
 {activeReel && <div className="overlay reel-overlay" onClick={() => setActiveReel(null)}><section ref={dialogRef} className="expanded-reel" role="dialog" aria-modal="true" aria-label={t(activeReel.name)} onClick={e => e.stopPropagation()}><button className="expanded-close icon-button" aria-label={t("Close spice story")} onClick={() => setActiveReel(null)}><X /></button><Reel key={activeReel.id} reel={activeReel} large onExpand={setActiveReel} /></section></div>}
 </>;
}
function Root(){const [admin,setAdmin]=useState(()=>window.location.hash.startsWith('#/admin'));useEffect(()=>{const change=()=>{setAdmin(window.location.hash.startsWith('#/admin'));window.scrollTo(0,0)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);return admin?<Admin/>:<App/>;}
createRoot(document.getElementById('root')).render(<LanguageProvider><ShopProvider><Root/></ShopProvider></LanguageProvider>);
