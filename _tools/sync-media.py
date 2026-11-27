#!/usr/bin/env python3
"""Copy the photos and video loops the pages reference (assets/img/26, assets/video/26)
from the options library (../frostival-options/ph and /v). Run after editing pages."""
import re, glob, os, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.join(R, '..', 'frostival-options')
pages = [p for p in glob.glob(os.path.join(R, '**', '*.html'), recursive=True) if '/_tools/' not in p]
refs = set()
for p in pages:
    refs |= set(re.findall(r'assets/(img|video)/26/([A-Za-z0-9_-]+\.(?:webp|mp4|jpg))', open(p).read()))
missing = []
for kind, name in sorted(refs):
    dst = os.path.join(R, 'assets', kind, '26', name)
    if os.path.exists(dst): continue
    src = os.path.join(LIB, 'ph' if kind == 'img' else 'v', name)
    if os.path.exists(src): shutil.copy2(src, dst)
    else: missing.append(f'{kind}/{name}')
print(len(refs), 'referenced;', 'missing:', missing or 'none')
