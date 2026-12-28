"""Локальный сайт с перемоткой видео: обычный http.server не умеет отдавать кусок файла.  python3 tools/serve.py 8791 site"""
import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Cache-Control','no-store'); super().end_headers()
    def send_head(self):
        if self.path.startswith('/sw.js'): self.n=None; self.send_error(404); return None  # без офлайн-кэша, чтобы видеть правки сразу
        r=self.headers.get('Range'); p=self.translate_path(self.path); m=re.match(r'bytes=(\d+)-(\d*)$',r or '')
        if not m or not os.path.isfile(p): self.n=None; return super().send_head()
        z=os.path.getsize(p); a=int(m[1]); b=min(int(m[2] or z-1),z-1)
        if a>=z: self.send_error(416); return None
        f=open(p,'rb'); f.seek(a); self.n=b-a+1
        self.send_response(206); self.send_header('Content-Type',self.guess_type(p)); self.send_header('Accept-Ranges','bytes'); self.send_header('Content-Range',f'bytes {a}-{b}/{z}'); self.send_header('Content-Length',str(self.n)); self.end_headers(); return f
    def copyfile(self,s,o):
        try:
            if self.n is None: return super().copyfile(s,o)
            while self.n>0:
                d=s.read(min(65536,self.n))
                if not d: break
                o.write(d); self.n-=len(d)
        except (BrokenPipeError,ConnectionResetError): self.close_connection=True
os.chdir(sys.argv[2]); http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
