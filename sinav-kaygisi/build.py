"""Sunumu tek bir HTML dosyasında birleştirir: python3 sinav-kaygisi/build.py"""
import base64, pathlib, re
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
css = (root / 'style.css').read_text()
for m in set(re.findall(r'url\((fonts/[^)]+\.woff2)\)', css)):
    b = base64.b64encode((root / m).read_bytes()).decode()
    css = css.replace(f'url({m})', f'url(data:font/woff2;base64,{b})')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
for src in ['lib/gsap.min.js', 'lib/three.min.js', 'app.js']:
    js = (root / src).read_text().replace('</script', '<\\/script')
    html = html.replace(f'<script src="{src}"></script>', '<script>' + js + '</script>')
out = root.parent / 'Sinav-Kaygisi-Sunum.html'
out.write_text(html)
print(out, len(html))
