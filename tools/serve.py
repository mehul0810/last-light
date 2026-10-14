"""Loopback-only static review server with room for concurrent texture requests."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import argparse
import functools

class ReviewServer(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8766)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(root))
    print(f'Last Light review: http://127.0.0.1:{args.port}', flush=True)
    ReviewServer(('127.0.0.1', args.port), handler).serve_forever()
