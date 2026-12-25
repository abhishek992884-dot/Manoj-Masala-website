import React,{useEffect,useRef,useState} from 'react';
import {LoaderCircle,MessageCircle,Send,Sparkles,X} from 'lucide-react';
import {backendConfigured,supabase} from './backend/supabase.js';
import {useI18n} from './i18n.jsx';
import './arena-assistant.css';

const suggestions=[
 'Recommend a spice for dal.',
 'Which masala should I use for paneer?'
];

export default function ArenaAssistant({products,shop}){
 const {language,t}=useI18n();
 const [open,setOpen]=useState(false);
 const [messages,setMessages]=useState([]);
 const [input,setInput]=useState('');
 const [pending,setPending]=useState(false);
 const [error,setError]=useState('');
 const endRef=useRef(null);

 useEffect(()=>{if(open)endRef.current?.scrollIntoView({behavior:'smooth',block:'end'})},[open,messages,pending,error]);
 useEffect(()=>{
  if(!open)return;
  const onKeyDown=event=>{if(event.key==='Escape')setOpen(false)};
  window.addEventListener('keydown',onKeyDown);
  return ()=>window.removeEventListener('keydown',onKeyDown);
 },[open]);

 async function sendMessage(event){
  event.preventDefault();
  const content=input.trim();
  if(!content||pending||content.length>500)return;
  setInput('');
  setError('');
  setMessages(current=>[...current,{role:'user',content}].slice(-20));
  setPending(true);
  try{
   if(!backendConfigured||!supabase)throw new Error('The assistant is not configured yet.');
   const catalog=products.slice(0,30).map(product=>({
    name:t(product.name),
    category:t(product.category),
    description:t(product.description||product.desc).slice(0,350),
    profile:t(product.profile).slice(0,160),
    usage:t(product.usage||product.use).slice(0,350),
    available:product.available===true
   }));
   const shopContext={
    name:t(shop.name),
    address:t(shop.address),
    hours:t(shop.hours),
    phone:shop.phone_display
   };
   const history=[...messages,{role:'user',content}].slice(-8);
   const {data,error:invokeError}=await supabase.functions.invoke('arena-assistant',{
    body:{messages:history,products:catalog,shop:shopContext,language}
   });
   if(invokeError)throw invokeError;
   if(typeof data?.reply!=='string'||!data.reply.trim())throw new Error('The assistant returned an invalid response.');
   setMessages(current=>[...current,{role:'assistant',content:data.reply.slice(0,4000)}].slice(-20));
  }catch{
   setError(backendConfigured?t('Sorry, I could not reach the spice guide. Please try again.'):t('The spice guide is not set up yet. Please contact the shop.'));
  }finally{setPending(false)}
 }

  if(window.__OFFLINE_EXPORT__)return null;
 return <div className="arena-assistant">
  {open&&<section className="arena-panel" role="dialog" aria-modal="false" aria-labelledby="arena-title">
   <header className="arena-header"><div className="arena-mark"><Sparkles size={18}/></div><div><h2 id="arena-title">{t('Spice guide')}</h2><p>{t('Ask us about spices and recipes')}</p></div><button type="button" className="arena-close" onClick={()=>setOpen(false)} aria-label={t('Close spice guide')}><X size={19}/></button></header>
   <div className="arena-messages" aria-live="polite" aria-relevant="additions text">
    {!messages.length&&<div className="arena-welcome"><strong>{t('Hello! How can I help?')}</strong><p>{t('Ask about our spices, or tell me what you are cooking for a recommendation.')}</p><div className="arena-suggestions">{suggestions.map(s=><button type="button" key={s} onClick={()=>{setInput(t(s));}}>{t(s)}</button>)}</div></div>}
    {messages.map((message,index)=><p className={'arena-message '+message.role} key={index}>{message.content}</p>)}
    {error&&<p className="arena-error" role="alert">{error}</p>}
    {pending&&<p className="arena-message assistant arena-thinking"><LoaderCircle size={16}/>{t('Thinking…')}</p>}
    <span ref={endRef}/>
   </div>
   <form className="arena-form" onSubmit={sendMessage}>
    <label className="arena-sr-only" htmlFor="arena-message">{t('Your message')}</label>
    <textarea id="arena-message" value={input} maxLength={500} rows={2} placeholder={t('Ask about spices…')} onChange={event=>setInput(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();event.currentTarget.form?.requestSubmit()}}} disabled={pending}/>
    <button type="submit" aria-label={t('Send message')} disabled={pending||!input.trim()}><Send size={18}/></button>
   </form>
   <p className="arena-disclaimer">{t('AI suggestions are general. Ask the shop to confirm stock and ingredients. Please do not share personal information.')}</p>
  </section>}
  <button type="button" className="arena-launcher" aria-expanded={open} aria-label={open?t('Close spice guide'):t('Ask our spice guide')} onClick={()=>setOpen(value=>!value)}>{open?<X size={22}/>:<><MessageCircle size={20}/><span>{t('Ask our spice guide')}</span></>}</button>
 </div>;
}
