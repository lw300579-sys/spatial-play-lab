"""Start local-only production previews for the design regression suite.

Run each project's build first. Reuses occupied ports without restarting services.
APPS_WORKSPACE defaults to this repository's parent directory.
"""
from pathlib import Path
import json
import os
import socket
import subprocess

portfolio = Path(__file__).resolve().parents[2]
base = Path(os.environ.get('APPS_WORKSPACE', portfolio.parent))
out = portfolio / '.artifacts/design/servers'
out.mkdir(parents=True, exist_ok=True)
apps = [
    ('portfolio', portfolio, 3100, 'next'),
    ('tennis', base / 'ARTennisGame', 3101, 'vite'),
    ('baseball', base / 'ARBaseballGame', 3102, 'vite'),
    ('slicer', base / 'AR Fruit Slicer', 3103, 'vite'),
    ('form', base / 'pickleball-app', 3104, 'form'),
    ('orbitap', base / 'arcade_game', 3105, 'vite'),
    ('jiku', base / 'wip/posture-app/assets/web-build', 3106, 'vite'),
    ('asl', base / 'ASL/asl-system/asl-web', 3107, 'next'),
    ('sports', base / 'Sports Analytics/frontend', 3108, 'vite'),
]
manifest_path = out / 'managed-previews.json'
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else []
for name, root, port, kind in apps:
    if not root.is_dir():
        print(f'{name}: missing source directory {root}')
        continue
    with socket.socket() as probe:
        if probe.connect_ex(('127.0.0.1', port)) == 0:
            print(f'{name}: reusing http://127.0.0.1:{port}; verify it is the intended build')
            continue
    build = root / ('.next/BUILD_ID' if kind == 'next' else 'dist/index.html')
    if not build.is_file():
        print(f'{name}: run npm run build in {root} first')
        continue
    command = (['npm', 'run', 'start', '--', '--hostname', '127.0.0.1', '--port', str(port)]
               if kind == 'next' else
               ['npm', 'run', 'preview', '--', '--host', '127.0.0.1', '--port', str(port), '--strictPort'])
    if kind == 'form':
        command += ['--config', 'vite.config.http.ts']
    with (out / f'{name}.log').open('w') as log:
        process = subprocess.Popen(command, cwd=root, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
    manifest.append({'app': name, 'root': str(root), 'port': port, 'pid': process.pid})
    print(f'{name}: started PID {process.pid}; verify http://127.0.0.1:{port}')
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n')
