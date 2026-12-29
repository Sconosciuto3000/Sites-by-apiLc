from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path.rstrip('/') or '/'
        if path in {'/', '/orders', '/finish', '/developing', '/privacy', '/terms',
                    '/it', '/it/orders', '/it/finish', '/it/developing', '/it/privacy', '/it/terms'}:
            self.path = '/index.html'
        super().do_GET()


if __name__ == '__main__':
    print('Sites is running at http://localhost:5500', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 5500), Handler).serve_forever()
