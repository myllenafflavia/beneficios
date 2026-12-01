"""Lê a planilha de parceiros (.xlsx) e embute a base no portal.
Uso: python3 scripts/atualizar_parceiros.py caminho/Site_Parceiros.xlsx"""
import sys, json, re, unicodedata, openpyxl
wb = openpyxl.load_workbook(sys.argv[1], data_only=True); ws = wb.worksheets[0]
def s(v): return '' if v is None else str(v).strip()
def nk(v): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s(v).lower()).encode('ascii', 'ignore').decode())
out = []
for r in ws.iter_rows(min_row=2, values_only=True):
    r = list(r[:12]) + [None] * max(0, 12 - len(r))
    if not s(r[0]): continue
    d = r[8]
    if isinstance(d, (int, float)): d = ('%g' % (d * 100 if d <= 1 else d)).replace('.', ',') + '%'
    ph = s(r[6]).replace('\n', ' ').strip()
    if ph.startswith('#'): ph = ''          # células com erro do Excel (#VALUE!)
    out.append([s(r[0]), s(r[1]), s(r[2]).upper(), s(r[3]), s(r[4]), s(r[5]).upper(), ph, s(r[7]), s(d), s(r[9]), s(r[10]), s(r[11])])
# Logo (coluna 12, opcional): vale para todas as unidades do mesmo parceiro
logos = {nk(o[0]): o[11] for o in out if o[11]}
for o in out:
    if not o[11]: o[11] = logos.get(nk(o[0]), '')
json.dump(out, open('data/parceiros.json', 'w'), ensure_ascii=False, separators=(',', ':'))
p = 'portal/digna-portal.html'; html = open(p).read()
data = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
html = re.sub(r'/\*PARCEIROS_INICIO\*/.*?/\*PARCEIROS_FIM\*/', lambda m: '/*PARCEIROS_INICIO*/' + data + '/*PARCEIROS_FIM*/', html, flags=re.S)
open(p, 'w').write(html); print(len(out), 'parceiros embutidos')
