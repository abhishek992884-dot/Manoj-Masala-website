import {writeFileSync,mkdirSync} from 'node:fs';
import {securityHeaders} from './security-headers.mjs';
mkdirSync('public',{recursive:true});
writeFileSync('public/_headers','/*\n'+Object.entries(securityHeaders).map(([k,v])=>`  ${k}: ${v}`).join('\n')+'\n  Strict-Transport-Security: max-age=31536000\n');
writeFileSync('vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:[...Object.entries(securityHeaders).map(([key,value])=>({key,value})),{key:'Strict-Transport-Security',value:'max-age=31536000'}]}]},null,2)+'\n');
