"""Package only the reviewed static build, never the project or environment files."""
from pathlib import Path
import json,re,zipfile
root=Path(__file__).resolve().parent.parent
build=root/'dist'
output=root.parent/'Manoj-Masala-Cloudflare-Upload.zip'
if not (build/'index.html').is_file():
    raise SystemExit('Build the website first with npm run build.')
files=[]
for p in sorted(build.rglob('*')):
    if not p.is_file():
        continue
    rel=p.relative_to(build)
    valid=(str(rel) in {'index.html','_headers'} or
           (len(rel.parts)==2 and rel.parts[0]=='assets' and p.suffix in {'.js','.css','.woff2'}) or
           (len(rel.parts)==2 and rel.parts[0]=='images' and p.suffix in {'.jpg','.jpeg','.png','.webp'}))
    if not valid or p.is_symlink():
        raise SystemExit('Unexpected build entry; refusing to package: '+str(rel))
    if p.stat().st_size>25*1024*1024:
        raise SystemExit('File exceeds direct-upload limit: '+str(rel))
    if p.suffix in {'.html','.js','.css'}:
        text=p.read_text()
        if re.search(r'sb_secret_[A-Za-z0-9_-]{16,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',text):
            raise SystemExit('Potential secret material detected; packaging stopped.')
    files.append((p,rel))
if len(files)>1000:
    raise SystemExit('Too many files for dashboard drag-and-drop upload.')
html=(build/'index.html').read_text()
for asset in re.findall(r'(?:src|href)="(/assets/[^"?#]+)"',html):
    if not (build/asset.lstrip('/')).is_file():
        raise SystemExit('Missing referenced build asset: '+asset)
headers=(build/'_headers').read_text()
for required in ['Content-Security-Policy:','X-Content-Type-Options: nosniff','Referrer-Policy: no-referrer']:
    if required not in headers:
        raise SystemExit('Missing deployment security policy: '+required)
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
    for p,rel in files:
        z.write(p,str(rel))
with zipfile.ZipFile(output) as z:
    assert z.testzip() is None
    assert 'index.html' in z.namelist()
    assert all(z.read(str(rel))==p.read_bytes() for p,rel in files)
report={'archive':output.name,'files':len(files),'size_bytes':output.stat().st_size,'checks':['index.html at archive root','only compiled assets, images and security headers','no source files or environment files','archive integrity and byte-for-byte build match','build asset references exist','files within dashboard upload limits','recognized secret patterns not found'],'publishing_status':'Not deployed. Owner must authenticate in Cloudflare and upload.','backend_status':'Live Supabase connection is pending; sample admin mode only.'}
(root/'checks/cloudflare-package-results.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
