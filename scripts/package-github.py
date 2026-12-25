"""Create a reproducible source backup without reading private env files or Git credentials."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib,json,re

root=Path(__file__).resolve().parent.parent
output=root.parent/'Manoj-Masala-GitHub-Backup.zip'
excluded_dirs={'.git','node_modules','dist','build','out','coverage','.cache','.npm','.local','.venv','__pycache__','.playwright-cli','.arena'}
allowed_dirs={'backend','checks','deployment','public','publishing-helper','scripts','supabase'}
allowed_root_suffixes={'.jsx','.css','.html','.json','.js','.md'}
blank_env=b'# Public browser configuration only. Never add secret or service-role keys.\nVITE_SUPABASE_URL=\nVITE_SUPABASE_PUBLISHABLE_KEY=\n'
entries={'.env.example':blank_env}
for p in sorted(root.rglob('*')):
    rel=p.relative_to(root)
    # Exclude before reading. Never open environment files or credential directories.
    if set(rel.parts)&excluded_dirs or p.is_symlink() or not p.is_file():continue
    if rel.name.startswith('.env'):continue
    if p.suffix.lower() in {'.pem','.key','.crt','.p12','.pfx','.log'}:continue
    if rel.parts[0]=='checks' and p.suffix!='.mjs':continue
    if len(rel.parts)==1:
        if rel.name!='.gitignore' and p.suffix not in allowed_root_suffixes:continue
    elif rel.parts[0] not in allowed_dirs:continue
    data=p.read_bytes()
    if p.suffix.lower() not in {'.jpg','.jpeg','.png','.webp','.woff2'}:
        text=data.decode('utf-8')
        secret_patterns=[r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',r'gh[pousr]_[A-Za-z0-9]{30,}',r'github_pat_[A-Za-z0-9_]{40,}',r'sb_secret_[A-Za-z0-9_-]{25,}']
        if any(re.search(pattern,text) for pattern in secret_patterns):raise SystemExit('Potential credential material: review '+str(rel)+' before packaging.')
    entries[rel.as_posix()]=data
required=['README.md','PROJECT-HANDOVER.md','GITHUB-UPLOAD.md','.gitignore','package.json','package-lock.json','src.jsx','Admin.jsx','supabase/migrations/202612140001_offline_shop.sql','supabase/migrations/202612140002_seed_shop.sql','public/images/turmeric.jpg','deployment/infinityfree/homepage.htaccess.example']
for name in required:
    if name not in entries:raise SystemExit('Missing required project file: '+name)
manifest={'format':'Manoj & Masala source backup','remote_status':'Not pushed to GitHub; owner authentication/upload required.','environment_template':'Generated blank; no original environment files read.','files':[{'path':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()} for name,data in sorted(entries.items())]}
entries['BACKUP-MANIFEST.json']=(json.dumps(manifest,indent=2)+'\n').encode()
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    for name,data in sorted(entries.items()):z.writestr('manoj-masala/'+name,data)
with ZipFile(output) as z:
    assert z.testzip() is None
    assert len(z.namelist())==len(entries)
    for name,data in entries.items():assert z.read('manoj-masala/'+name)==data
    assert not any(any(part in excluded_dirs for part in Path(name).parts) for name in z.namelist())
print(json.dumps({'archive':str(output),'files':len(entries),'bytes':output.stat().st_size,'verification':'ZIP integrity, required source files, exclusions and SHA-256 manifest verified.','github_status':'Not pushed.'},indent=2))
