# Run after changing any file: python3 tools/stamp.py
# Gives sw.js a new version name so devices pick up the update.
import hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
s = open('sw.js').read()
files = json.loads(re.search(r'FILES = (\[.*?\]);', s).group(1))
v = hashlib.sha256(b''.join(open(f, 'rb').read() for f in files if f != './')).hexdigest()[:10]
open('sw.js', 'w').write(re.sub(r"cabinets-[0-9a-f]{10}", 'cabinets-' + v, s, count=1))
print('Version', v)
