import re,base64,json,pathlib,zipfile,hashlib,html as html_utils
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'dist/index.html').read_text()
for p in (root/'dist/assets').glob('*.css'):
    css=re.sub(r"@import url\([^;]+;",'',p.read_text())
    html=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',html)
images={p.stem:'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (root/'public/images').glob('*.jpg')}
for p in (root/'dist/assets').glob('*.js'):
    script='<script>window.__OFFLINE_EXPORT__=true;window.__SPICE_IMAGES__='+json.dumps(images)+'</script><script type="module">'+p.read_text().replace('</script','<\\/script')+'</script>'
    html=re.sub(r'<script type="module"[^>]*></script>',lambda m:script,html)
# Allow only the exact packaged scripts: no arbitrary inline scripts or eval.
hashes=["'sha256-"+base64.b64encode(hashlib.sha256(body.encode()).digest()).decode()+"'" for body in re.findall(r'<script[^>]*>(.*?)</script>',html,re.S)]
csp="; ".join(["default-src 'none'","script-src "+' '.join(hashes),"style-src 'unsafe-inline' https://fonts.googleapis.com","font-src https://fonts.gstatic.com","img-src data:","connect-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'"])
html=html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+html_utils.escape(csp,quote=True)+'">',1)
(root.parent/'Manoj-and-Masala.html').write_text(html)
# Keep the previously shared download path current, too.
(root.parent/'Mitti-and-Masala.html').write_text(html)
for filename in ['Manoj-and-Masala-source.zip','Mitti-and-Masala-source.zip']:
    with zipfile.ZipFile(root.parent/filename,'w',zipfile.ZIP_DEFLATED) as z:
        for p in root.rglob('*'):
            if not p.is_file():continue
            rel=p.relative_to(root)
            if set(rel.parts)&{'node_modules','dist','.git'}:continue
            if rel.parts[0]=='checks' and p.suffix not in {'.mjs','.json'}:continue
            if (rel.name.startswith('.env') and rel.name!='.env.example') or p.suffix.lower() in {'.pem','.key','.crt'}:continue
            z.write(p,'manoj-masala/'+str(rel))
print('Manoj & Masala website and source ZIP ready; standalone script hashes added.')
