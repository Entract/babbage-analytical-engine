"""Open the site on this computer only: python serve.py [port], then http://127.0.0.1:8172/"""
import http.server, os, sys, functools
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/atom+xml'}
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size = 128
S(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8172), functools.partial(H, directory=os.path.dirname(os.path.abspath(__file__)))).serve_forever()
