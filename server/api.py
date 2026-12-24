import sys, base64, json, os, re, sqlite3, time, urllib.request
from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
from nakdimon import diacritize

local = __name__ == "__main__" and "--local" in sys.argv
origin = "http://127.0.0.1:18736" if local else "https://ivrit.example.org"
credentials = os.getenv("CREDENTIALS_DIRECTORY")
key = "" if local or not credentials else (Path(credentials)/"tts").read_text().strip()
db = sqlite3.connect(":memory:" if local else "/var/lib/ivrit/usage.db")
db.execute("CREATE TABLE IF NOT EXISTS budget (day INTEGER PRIMARY KEY, chars INTEGER NOT NULL)")
def reserve(n):
    day = int(time.time()//86400)
    with db:
        db.execute("DELETE FROM budget WHERE day < ?", (day-32,))
        total = db.execute("SELECT COALESCE(SUM(chars),0) FROM budget").fetchone()[0]
        if total + n > 50000:
            return False
        db.execute("INSERT INTO budget VALUES (?,?) ON CONFLICT(day) DO UPDATE SET chars=chars+excluded.chars",(day,n))
    return True

def speech(text):
    payload = {"input":{"text":text},"voice":{"languageCode":"he-IL","name":"he-IL-Standard-A"},
               "audioConfig":{"audioEncoding":"MP3","speakingRate":0.92}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize",
          json.dumps(payload).encode(), {"Content-Type":"application/json","X-Goog-Api-Key":key})
    with urllib.request.urlopen(req,timeout=10) as res:
        return base64.b64decode(json.load(res)["audioContent"])

class API(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(Path(__file__).resolve().parents[1]/"web"))
    def do_GET(self):
        if local: return super().do_GET()
        self.send_error(405)
    def do_HEAD(self):
        if local: return super().do_HEAD()
        self.send_error(405)
    def log_message(self,*args): pass
    def do_POST(self):
        if self.headers.get("Origin")!=origin or self.headers.get("X-Ivrit")!="1":
            return self.send_error(403)
        try:
            size=int(self.headers.get("Content-Length",0))
            if not 0<size<=2048: raise ValueError
            text=self.rfile.read(size).decode().strip()
            if len(text)>480 or not re.search("[א-ת]",text): raise ValueError
        except ValueError: return self.send_error(400)
        try:
            if self.path=="/api/vowels":
                data=diacritize(text).encode()
                mime="text/plain; charset=utf-8"
            elif self.path=="/api/speech":
                if not key: return self.send_error(503)
                if not reserve(len(text)): return self.send_error(429)
                data=speech(text)
                mime="audio/mpeg"
            else: return self.send_error(404)
        except Exception as exc:
            print(type(exc).__name__, flush=True)
            return self.send_error(502)
        self.send_response(200)
        self.send_header("Content-Type",mime)
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)
diacritize("שלום")
HTTPServer(("127.0.0.1", 18736), API).serve_forever()
