"""Turn a .docx transcript into plain text lines "Speaker 1:02: words". Uses only the standard library."""
import pathlib, re, sys, zipfile
import xml.etree.ElementTree as ET

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'

def text_of(p):
    s = ''
    for e in p.iter():
        if e.tag == W + 't': s += e.text or ''
        elif e.tag in (W + 'br', W + 'cr'): s += '\n'
        elif e.tag == W + 'tab': s += ' '
    return s

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
if src.suffix.lower() == '.docx':
    body = ET.fromstring(zipfile.ZipFile(src).read('word/document.xml'))
    raw = '\n'.join(text_of(p) for p in body.iter(W + 'p'))
else:
    raw = src.read_text(encoding='utf-8-sig')
lines, who = [], None
for line in (x.strip() for x in raw.splitlines()):
    m = re.match(r'^(\S.{0,60}?)\s+(\d{1,2}(?::\d{2}){1,2})$', line)
    if m:
        who = f'{m[1]} {m[2]}: '
        lines.append(who)
    elif line:
        if who and lines: lines[-1] += (' ' if not lines[-1].endswith(': ') else '') + line
        else: lines.append(line)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('\n'.join(lines), encoding='utf-8')
print(f'{out}: {len(lines)} lines')
