// This module is also used by Vite before bundling, so secrets cannot be inlined accidentally.
export function isPublicKey(key){
 if(typeof key!=='string'||key.startsWith('sb_secret_'))return false;
 if(key.startsWith('sb_publishable_'))return key.length>20;
 try{const payload=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return payload.role==='anon'}catch{return false}
}
export function isProjectUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname)&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash}catch{return false}}
export function validPublicConfig(url,key){return isProjectUrl(url)&&isPublicKey(key)}
