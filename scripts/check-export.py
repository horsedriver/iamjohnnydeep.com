import pathlib, sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
root = pathlib.Path(sys.argv[1]).resolve()
class Parser(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ('src', 'href') or not value:
                continue
            path = unquote(urlsplit(value).path)
            if path.startswith('/_next/'):
                target = root / path.lstrip('/')
                assert target.is_file() and target.stat().st_size, path
for page in root.rglob('*.html'):
    Parser().feed(page.read_text())
assert not (root / 'ep').exists(), 'Media must not be in the deployment artifact'
print('STATIC_EXPORT_PASS')
