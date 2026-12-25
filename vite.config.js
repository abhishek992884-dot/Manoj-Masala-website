import {defineConfig,loadEnv} from 'vite';
import {validPublicConfig} from './backend/public-config.js';
// Development only. Deploy the dist/ folder, never the Vite development server.
const previewHost=process.env.PREVIEW_HOST||'5173-idtb1thw9mvy9jon0mett.e2b.app';
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'VITE_SUPABASE_');
 const url=env.VITE_SUPABASE_URL||'';const key=env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
 if((url||key)&&!validPublicConfig(url,key))throw new Error('Invalid Supabase public configuration. Use the approved HTTPS project URL and a publishable/anon key only. Never use a secret or service-role key.');
 return {
 server:{
  host:'0.0.0.0',
  allowedHosts:[previewHost],
  cors:false,
  fs:{strict:true,allow:[process.cwd()],deny:['.env','.env.*','**/*.{crt,pem,key}','**/.git/**','**/checks/**']},
  headers:{'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()'}
 },
 build:{sourcemap:false}
};});
