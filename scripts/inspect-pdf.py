import sys,pathlib
sys.path.insert(0,str(pathlib.Path('.qa-python').resolve()))
import pymupdf
files=sorted(pathlib.Path('api/storage/app/private/pdf-cache').glob('*.pdf'),key=lambda p:p.stat().st_mtime,reverse=True)
for i in [0,9,12,30]:
 p=files[i];d=pymupdf.open(p);print(i,len(d),d[0].get_text()[:90].encode('unicode_escape').decode());d[0].get_pixmap(matrix=pymupdf.Matrix(1.25,1.25)).save(f'artifacts/pdf-check-{i}.png')
