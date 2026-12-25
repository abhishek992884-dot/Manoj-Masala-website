import {loadEnv} from 'vite';
// Allow the single configured Supabase project origin, never a wildcard.
const publicEnv=loadEnv('production',process.cwd(),'VITE_SUPABASE_');
let projectOrigin='';
try{const u=new URL(process.env.VITE_SUPABASE_URL||publicEnv.VITE_SUPABASE_URL||'');if(u.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname)&&!u.username&&!u.password&&u.pathname==='/')projectOrigin=u.origin}catch{}
export const contentSecurityPolicy=["default-src 'none'","script-src 'self'","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' https://fonts.gstatic.com","img-src 'self' data:","connect-src "+(projectOrigin||"'none'"),"object-src 'none'","base-uri 'none'","form-action 'none'","frame-ancestors 'self'"].join('; ');
export const securityHeaders={'Content-Security-Policy':contentSecurityPolicy,'X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()','Cross-Origin-Opener-Policy':'same-origin','X-DNS-Prefetch-Control':'off'};
