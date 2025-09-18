#!/usr/bin/env python3
"""
Simple HTTP server for CTF challenge.
Serves static files and images directly via URL paths.
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

PORT = 8081

class CTFHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def _serve_image(self, method: str):
        image_path = self.path.lstrip('/')
        if not os.path.exists(image_path):
            return False
        ext = os.path.splitext(image_path)[1].lower()
        content_type = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.bmp': 'image/bmp',
            '.webp': 'image/webp',
        }.get(ext, 'application/octet-stream')

        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        if method == 'GET':
            with open(image_path, 'rb') as f:
                self.wfile.write(f.read())
        return True

    def do_HEAD(self):
        if self.path.endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp')) and os.path.exists(self.path.lstrip('/')):
            # Reuse GET logic but do not write body
            self._serve_image('HEAD')
            return
        return super().do_HEAD()

    def do_GET(self):
        if self.path.endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp')):
            if self._serve_image('GET'):
                return
        return super().do_GET()

if __name__ == "__main__":
    print(f"🚀 CTF Server starting on port {PORT}")
    print(f"📁 Serving from: {os.getcwd()}")
    print(f"🌐 Access at: http://localhost:{PORT}")
    print(f"🖼️  Place your image as 'sus.png' in the root directory")
    print(f"🔗 Image will be accessible at: http://localhost:{PORT}/sus.png")
    print("\nPress Ctrl+C to stop the server")
    
    try:
        with socketserver.TCPServer(("", PORT), CTFHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n👋 Server stopped")
        sys.exit(0)
