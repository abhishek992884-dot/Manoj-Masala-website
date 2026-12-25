import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync(new URL('../backend/default-data.json',import.meta.url)));
const sqlValue=value=>typeof value==='boolean'?(value?'true':'false'):typeof value==='number'?String(value):value===null?'null':"'"+(typeof value==='object'?JSON.stringify(value):value).replaceAll("'","''")+"'";
let sql='-- Initial nine spices, three brand reels and shop information.\n-- Prepared locally; not applied to a Supabase project yet.\n-- ON CONFLICT DO NOTHING preserves any existing shop edits.\nbegin;\n';
for(const [table,rows] of [['masala_products',data.products],['masala_reels',data.reels],['masala_shop',[data.settings]]]){
 for(const row of rows){const {version,...record}=row;const fields=Object.keys(record);sql+='insert into public.'+table+' ('+fields.map(f=>'"'+f+'"').join(',')+') values ('+fields.map(f=>sqlValue(record[f])).join(',')+') on conflict (id) do nothing;\n';}
}
sql+='commit;\n';fs.writeFileSync(new URL('../supabase/migrations/202612140002_seed_shop.sql',import.meta.url),sql);console.log('Initial catalog migration generated.');
