"""يشغّل الموقع على جهازك حتى تعمل الفيديوهات داخله:  python start.py"""
import functools, http.server, pathlib, webbrowser
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pathlib.Path(__file__).parent))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 8000), handler)
print("الموقع يعمل على http://localhost:8000  — أغلق هذه النافذة للإيقاف")
webbrowser.open("http://localhost:8000")
server.serve_forever()
