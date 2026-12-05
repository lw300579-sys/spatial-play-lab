from pathlib import Path
import shutil, json, hashlib, sys
base=Path('/Users/ariswerdlow/Downloads/My Website')
release=base/'.artifacts/design/vercel-release'
apps={'tennis':Path('/Users/ariswerdlow/Downloads/ARTennisGame'),'baseball':Path('/Users/ariswerdlow/Downloads/ARBaseballGame'),'jiku':Path('/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build')}
for name,root in apps.items():
    if len(sys.argv)>1 and name!=sys.argv[1]: continue
    stage=release/name
    (stage/'.vercel').mkdir(parents=True,exist_ok=True)
    shutil.copy2(root/'.vercel/project.json',stage/'.vercel/project.json')
    output=stage/'.vercel/output'
    output.mkdir(exist_ok=True)
    if (output/'static').exists(): shutil.rmtree(output/'static')
    shutil.copytree(root/'dist',output/'static')
    config=json.loads((root/'vercel.json').read_text())
    routes=[{'src':h['source'],'headers':{v['key']:v['value'] for v in h['headers']},'continue':True} for h in config.get('headers',[])]
    routes += [{'src':'/(?:|index.html|sw.js)','headers':{'Cache-Control':'public, max-age=0, must-revalidate'},'continue':True},{'handle':'filesystem'},{'src':'/[^.]*','dest':'/index.html'}]
    (output/'config.json').write_text(json.dumps({'version':3,'routes':routes},indent=2))
    manifest={str(p.relative_to(root/'dist')):hashlib.sha256(p.read_bytes()).hexdigest() for p in (root/'dist').rglob('*') if p.is_file()}
    (stage/'tested-build-hashes.json').write_text(json.dumps(manifest,indent=2))
    print(name,len(manifest),'tested files staged')
if len(sys.argv)>1: sys.exit(0)
stage=release/'portfolio'
(stage/'.vercel').mkdir(parents=True,exist_ok=True)
shutil.copy2(base/'.vercel/project.json',stage/'.vercel/project.json')
for folder in ['src','public']:
    shutil.copytree(base/folder,stage/folder,dirs_exist_ok=True)
for filename in ['package.json','package-lock.json','next.config.ts','tsconfig.json','next-env.d.ts','postcss.config.mjs','vercel.json']:
    shutil.copy2(base/filename,stage/filename)
print('Portfolio source staged with explicit file allowlist')
