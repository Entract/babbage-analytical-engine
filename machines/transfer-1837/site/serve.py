"""Local check of the number wheels. Serve only the demo and its imports."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
SITE = (HERE / '../../../site').resolve()
FILES = {'/'+name: HERE/name for name in ('try.html','try.js','wheels.pack','rest.json','wheels-worker.js')}
FILES['/'] = FILES['/try.html']
for name in ('machine.mjs','mesh.mjs','contact.mjs','model.json','cage.json'):
    FILES['/'+name] = HERE.parent/name
for name in ('vendor/three.module.min.js','js/machine.js'):
    FILES['/'+SITE.parent.name+'/'+SITE.name+'/'+name] = SITE/name
    FILES['/'+SITE.name+'/'+name] = SITE/name
TYPES = {'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html; charset=utf-8',
         '.json':'application/json','.pack':'application/octet-stream'}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = FILES.get(urlsplit(self.path).path)
        if path is None or not path.is_file():
            self.send_error(404)
            return
        data = path.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', TYPES[path.suffix])
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv)>1 else 8175
    with ThreadingHTTPServer(('127.0.0.1', port), Handler) as server:
        print(f'http://127.0.0.1:{port}/try.html', flush=True)
        server.timeout = 900
        server.idle = False
        def expire():
            server.idle = True
        server.handle_timeout = expire
        while not server.idle:
            server.handle_request()
