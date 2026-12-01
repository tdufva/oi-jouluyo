"""Local-only preview with fresh source files on every reload."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).resolve().parent), **kwargs)

    def do_GET(self):
        parts = unquote(urlsplit(self.path).path).split('/')
        if any(part.startswith('.') or part in ('__pycache__', 'infrastructure') for part in parts if part):
            self.send_error(404)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()

    def log_message(self, *_):
        pass

if __name__ == '__main__':
    print('Kalenteri: http://localhost:4173/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 4173), PreviewHandler).serve_forever()
