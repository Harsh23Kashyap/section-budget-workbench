"""Bind the application script to its content and integrity hash."""
import base64
import hashlib
from pathlib import Path
import re

root=Path(__file__).resolve().parent/'website'
raw=(root/'app.js').read_bytes()
digest=hashlib.sha256(raw).digest()
name='app.'+digest.hex()[:16]+'.js'
(root/name).write_bytes(raw)
page=(root/'index.html').read_text()
tag='<script src="'+name+'" integrity="sha256-'+base64.b64encode(digest).decode()+'" crossorigin="anonymous" defer></script>'
page=re.sub(r'<script src="app(?:\.[a-f0-9]+)?\.js"[^>]*></script>',lambda _:tag,page)
(root/'index.html').write_text(page)
print(name)
