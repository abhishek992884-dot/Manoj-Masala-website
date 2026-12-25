import React,{createContext,useContext,useEffect,useState,useCallback} from 'react';
import defaults from './default-data.json';
import {backendConfigured,loadPublicShop} from './supabase.js';
import {rowToProduct,parseRecord} from './validation.js';
const Context=createContext(null);
export function ShopProvider({children}){
 const [data,setData]=useState(defaults);const [status,setStatus]=useState(backendConfigured?'loading':'unconfigured');const [error,setError]=useState('');
 const refresh=useCallback(async()=>{
  if(!backendConfigured)return;
  setError('');setStatus('loading');
  try{const content=await loadPublicShop();const validated={products:content.products.map(p=>parseRecord('products',p)),reels:content.reels.map(r=>parseRecord('reels',r)),settings:parseRecord('settings',content.settings)};setData(validated);setStatus('live')}
  catch{setStatus('error');setError('Live shop updates are temporarily unavailable. Showing the saved collection; please call to confirm availability.')}
 },[]);
 useEffect(()=>{refresh()},[refresh]);
 const previewUpdate=next=>{setData(next);setStatus('preview');setError('')};
 const products=data.products.filter(p=>p.published).sort((a,b)=>a.sort_order-b.sort_order).map(rowToProduct);
 const reels=data.reels.filter(r=>r.published).sort((a,b)=>a.sort_order-b.sort_order);
 return <Context.Provider value={{products,reels,shop:data.settings,status,error,refresh,previewUpdate,clearPreview:()=>{setData(defaults);setStatus(backendConfigured?'loading':'unconfigured');setError('')}}}>{children}</Context.Provider>;
}
export const useShop=()=>useContext(Context);
export {defaults};
