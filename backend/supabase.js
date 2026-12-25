import {createClient} from '@supabase/supabase-js';
import {validPublicConfig} from './public-config.js';
const url=import.meta.env.VITE_SUPABASE_URL||'';
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
export const backendConfigured=!window.__OFFLINE_EXPORT__&&validPublicConfig(url,key);
export const backendOrigin=backendConfigured?new URL(url).origin:'';
export const supabase=backendConfigured?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}}):null;
export const backendStatus=backendConfigured?'Configured':'Project connection pending';
export const tableNames={products:'masala_products',reels:'masala_reels',settings:'masala_shop'};
export async function loadPublicShop(){
 if(!supabase)throw new Error('Supabase project is not configured.');
 const requests=await Promise.all([
  supabase.from(tableNames.products).select('*').eq('published',true).order('sort_order').order('id'),
  supabase.from(tableNames.reels).select('*').eq('published',true).order('sort_order').order('id'),
  supabase.from(tableNames.settings).select('*').eq('id','main').single()
 ]);
 for(const result of requests)if(result.error)throw new Error('Shop content could not be loaded. Check the connection and database setup.');
 return {products:requests[0].data,reels:requests[1].data,settings:requests[2].data};
}
export async function checkAdmin(){
 if(!supabase)return false;
 const {data:{user},error}=await supabase.auth.getUser();if(error||!user)return false;
 const {data,error:permissionError}=await supabase.from('masala_admins').select('user_id').eq('user_id',user.id).maybeSingle();
 if(permissionError)throw new Error('Admin permissions could not be verified. Confirm the database setup.');
 return !!data;
}
export async function loadAdminShop(){
 if(!supabase)throw new Error('Connect a Supabase project first.');
 if(!await checkAdmin())throw new Error('This account is not an approved shop administrator.');
 const results=await Promise.all([supabase.from(tableNames.products).select('*').order('sort_order'),supabase.from(tableNames.reels).select('*').order('sort_order'),supabase.from(tableNames.settings).select('*').eq('id','main').single()]);
 for(const r of results)if(r.error)throw new Error('Admin content could not be loaded. Try signing in again.');
 return {products:results[0].data,reels:results[1].data,settings:results[2].data};
}
export async function saveRecord(kind,record,{isNew=false}={}){
 if(!supabase)throw new Error('No project connected. Nothing has been saved.');
 const table=tableNames[kind];if(!table)throw new Error('Unknown content type.');
 const {version,...payload}=record;
 const query=isNew?supabase.from(table).insert(payload).select():supabase.from(table).update(payload).eq('id',payload.id).eq('version',version).select();
 const {data,error}=await query;
 if(error)throw new Error(error.code==='23505'?'That ID already exists. Choose a different ID.':error.code==='42501'?'Permission denied. Sign in with an approved administrator account.':'Save failed. Check your connection and try again.');
 if(!data?.length)throw new Error('This record changed elsewhere or access was removed. Reload the latest data before editing.');
 return data[0];
}
