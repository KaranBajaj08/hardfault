"""Build the downloadable ZIP from tracked source and pinned compiler assets."""
import base64, hashlib, io, json, subprocess, sys, tarfile, zipfile
from pathlib import Path

repo = Path(__file__).resolve().parents[1]
src = repo/'tools/hardfault-mock'
version = json.loads((src/'plugins/hardfault/plugin.json').read_text())['version']
folder = 'HardFault-Mock-'+version
output = Path(sys.argv[1]) / (folder + '.zip')
url = 'https://registry.npmjs.org/@live-codes/clang-wasm/-/clang-wasm-0.3.0.tgz'
digest = 'huXYRvmE1hwZfykw71W9/5N0Yz0yFhOPreg5cZaWGp29IY+v4w04vXUpXPPJxUftnNF41DzPG4LgoWGFeSxV9g=='
pkg = subprocess.check_output(['curl','-fsSL','--retry','2',url])
if hashlib.sha512(pkg).digest()!=base64.b64decode(digest):
    sys.exit('Unexpected compiler package digest')
assets = ['bin/clang.wasm.gz','bin/lld.wasm.gz','bin/memfs.wasm.gz',
          'bin/sysroot.tar.gz','runtime-manifest.v1.json','clang-wasm.global.js']
files = subprocess.check_output(['git','ls-files','-z'],cwd=src).decode().split('\0')
items = {p:(src/p).read_bytes() for p in files if p and p!='.gitignore'}
with tarfile.open(fileobj=io.BytesIO(pkg),mode='r:gz') as arc:
    for p in assets:
        name = ('package/dist/' if p.endswith('.js') else 'package/assets/')+p
        items['plugins/hardfault/clang/'+p] = arc.extractfile(name).read()
with zipfile.ZipFile(output, 'w') as z:
    for name,data in sorted(items.items()):
        info = zipfile.ZipInfo(folder+'/'+name,(2026,12,25,0,0,0))
        info.external_attr=0o100644<<16
        z.writestr(info,data,compress_type=zipfile.ZIP_STORED if name.endswith('.gz') else zipfile.ZIP_DEFLATED)
print(output, hashlib.sha256(output.read_bytes()).hexdigest())
