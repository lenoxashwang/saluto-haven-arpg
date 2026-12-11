#!/usr/bin/env python3
import os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', lambda m: f"<style>\n{open(os.path.join(ROOT, m.group(1)), encoding='utf-8').read()}\n</style>", html)
html = re.sub(r'<script\s+defer\s+src="([^"]+)"\s*></script>', lambda m: f"<script>\n{open(os.path.join(ROOT, m.group(1)), encoding='utf-8').read()}\n</script>", html)
out_path = os.path.join(ROOT, 'dist_single_poe_undecember_arpg.html')
open(out_path, 'w', encoding='utf-8').write(html)
print(f"Bundled: {out_path} ({os.path.getsize(out_path):,} bytes)")
