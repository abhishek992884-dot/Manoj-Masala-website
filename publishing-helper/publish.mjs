import {spawn} from 'node:child_process';
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createInterface} from 'node:readline/promises';
import {stdin as input,stdout as output} from 'node:process';

// Runs on the account owner's computer. No passwords, API keys or tokens are requested.
const root=path.dirname(fileURLToPath(import.meta.url));
const website=path.join(root,'website');
const cli='wrangler@4.176.0';
const safeEnv={...process.env};
// Always use the official browser sign-in rather than any accidentally exposed API key.
for(const key of ['CLOUDFLARE_API_TOKEN','CLOUDFLARE_API_KEY','CLOUDFLARE_EMAIL','CF_API_TOKEN','CF_API_KEY','CF_EMAIL','CLOUDFLARE_ACCOUNT_ID','CF_ACCOUNT_ID'])delete safeEnv[key];
safeEnv.WRANGLER_SEND_METRICS='false';
function validateBundle(){
 if(!existsSync(path.join(website,'index.html'))||!existsSync(path.join(website,'_headers')))throw new Error('Website files are missing. Extract the entire ZIP before opening the publisher.');
 let count=0;
 function visit(folder){for(const item of readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,item.name);if(item.isSymbolicLink())throw new Error('Unexpected symbolic link in website.');if(item.isDirectory()){visit(file);continue}const rel=path.relative(website,file).split(path.sep).join('/');if(!/^(index\.html|_headers|assets\/[A-Za-z0-9_-]+\.(js|css|woff2)|images\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp))$/.test(rel))throw new Error('Unexpected file in website folder: '+rel);if(statSync(file).size>25*1024*1024)throw new Error('A website file exceeds the upload limit.');count++}}
 visit(website);return count;
}
function run(args){return new Promise((resolve,reject)=>{
 // Windows needs its command interpreter to invoke npx.cmd; all arguments below are fixed
 // or restricted to a DNS-safe project name. Credentials are never command arguments.
 const child=spawn(process.platform==='win32'?'npx.cmd':'npx',['--yes',cli,...args],{cwd:root,env:safeEnv,stdio:'inherit',shell:process.platform==='win32'});
 child.on('error',()=>reject(new Error('Could not start the Cloudflare CLI. Install Node.js LTS, reopen your terminal, and try again.')));
 child.on('exit',(code,signal)=>code===0?resolve():reject(new Error(signal?'Publishing was interrupted.':'Cloudflare did not complete this step. Read its message above. Do not share authentication codes or tokens.')));
})}
async function main(){
 const files=validateBundle();
 if(process.argv.includes('--check')){console.log('Local package check passed: '+files+' website files. No login, installation, upload or network request was performed.');return}
 const [major,minor]=process.versions.node.split('.').map(Number);
 if(major<22||(major===22&&minor<19))throw new Error('Install the current Node.js LTS from https://nodejs.org/ (version 22.19 or newer), then reopen this publisher.');
 console.log('\nMANOJ & MASALA — WEBSITE PUBLISHER\n');
 console.log('This helper downloads the official Cloudflare Wrangler CLI from npm.');
 console.log('You sign in on Cloudflare in your own browser. Do not paste passwords or tokens into this helper or chat.');
 console.log('Only the website/ folder will be uploaded. The site and its phone/map details will become public.');
 console.log('It will NOT connect Supabase, create database tables, or activate live admin saving.');
 console.log('Use a free Cloudflare Pages project. Do not approve a paid upgrade just to run this publisher.\n');
 const prompt=createInterface({input,output});
 let project,mode;
 try{
  project=(await prompt.question('Website project name [manoj-masala-ludhiana]: ')).trim()||'manoj-masala-ludhiana';
  if(!/^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/.test(project))throw new Error('Use 1–58 lowercase letters/numbers/hyphens, starting and ending with a letter or number.');
  mode=(await prompt.question('Create a NEW project, or update an EXISTING project? [new/existing; default new]: ')).trim().toLowerCase()||'new';
  if(!['new','existing'].includes(mode))throw new Error('Choose new or existing.');
  if(mode==='existing')console.log('WARNING: Uploading replaces the live deployment on the chosen existing project.');
  const consent=(await prompt.question('Make this website public on your Cloudflare account? Type YES to continue: ')).trim();
  if(consent!=='YES'){console.log('Cancelled. Nothing has been uploaded.');return}
 }finally{prompt.close()}
 await run(['login']);
 await run(['whoami']);
 const confirm=createInterface({input,output});let approved;
 try{approved=(await confirm.question('\nCheck the account shown above. Is this the account you want to publish to? Type YES: ')).trim()==='YES'}finally{confirm.close()}
 if(!approved){console.log('Stopped before project creation/upload. No website was deployed.');return}
 if(mode==='new')await run(['pages','project','create',project,'--production-branch','main']);
 await run(['pages','deploy','website','--project-name',project,'--branch','main']);
 console.log('\nDeployment completed. Open the actual HTTPS website URL printed by Cloudflare above.');
 console.log('Copy that PUBLIC URL into the chat for checking. Do not share tokens, login codes or passwords.');
 console.log('Your Supabase backend still needs separate connection and verification.');
}
main().catch(error=>{console.error('\n'+error.message);console.error('No success is assumed. If a project was created but upload failed, rerun and choose existing with that project name.');process.exitCode=1});
