import {z} from 'zod';
export const categories=['Everyday essentials','Signature blends','Whole spices'];
export const imageNames=['turmeric','chili','garam','whole','pepper-powder','mixed-masala','jeera','black-pepper','saunf','hero-spices'];
export const localized=(max)=>z.object({en:z.string().trim().min(1,'English text is required.').max(max),hi:z.string().trim().max(max).default(''),pa:z.string().trim().max(max).default('')});
const position=z.number().int().min(0).max(10000);
const version=z.number().int().positive().default(1);
export const productSchema=z.object({
 id:z.string().regex(/^[a-z][a-z0-9-]{1,63}$/,'Use a 2–64 character ID with lowercase letters, numbers and hyphens.'),
 name:localized(120),eyebrow:localized(180),category:z.enum(categories),image:z.enum(imageNames),description:localized(2000),profile:localized(300),badge:localized(120),usage:localized(2000),aliases:z.string().max(500).default(''),published:z.boolean(),available:z.boolean(),sort_order:position,version
});
export const reelSchema=z.object({id:z.string().regex(/^[a-z][a-z0-9-]{1,63}$/),name:localized(120),tag:localized(180),ingredient:localized(180),image:z.enum(imageNames),color:z.string().regex(/^#[a-fA-F0-9]{6}$/),note:localized(700),frames:z.array(z.tuple([localized(180),localized(180)])).length(3),published:z.boolean(),sort_order:position,version});
export const settingsSchema=z.object({id:z.literal('main'),name:localized(120),tagline:localized(180),address:localized(500),hours:localized(300),phone_e164:z.string().regex(/^\+[1-9][0-9]{7,14}$/,'Enter an international phone number, for example +919501378124.'),phone_display:z.string().trim().min(5).max(40),maps_url:z.string().url().max(1000).refine(value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&['maps.app.goo.gl','www.google.com','maps.google.com'].includes(u.hostname)&&(!u.hostname.endsWith('google.com')||u.pathname==='/maps'||u.pathname.startsWith('/maps/'))}catch{return false}},'Use an HTTPS Google Maps link.'),version});
export function parseRecord(kind,data){const schema={products:productSchema,reels:reelSchema,settings:settingsSchema}[kind];if(!schema)throw new Error('Unknown content type.');const result=schema.safeParse(data);if(!result.success){const issue=result.error.issues[0];throw new Error(issue.path.join('.')+': '+issue.message)}return result.data;}
export function rowToProduct(row){return {...row,desc:row.description,use:row.usage};}
export function searchableProduct(p,translate){return [p.aliases||'',p.category,...['en','hi','pa'].flatMap(language=>[translate(p.name,language),translate(p.description||p.desc,language)])].join(' ').toLowerCase();}
