"""Gera os códigos de acesso dos parceiros (um por marca) a partir de data/parceiros.json.
Uso: python3 scripts/gerar_acessos.py saida/acessos-parceiros.csv
O CSV tem segredos: não guarde dentro do repositório. Importe na aba "Acessos" da planilha de usos."""
import sys, json, csv, re, secrets, unicodedata
ALFA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'   # sem 0, O, 1, I, L

def norm(s):
    s = unicodedata.normalize('NFD', str(s)).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', s).strip()

def marca(n):           # mesma regra do script da planilha
    return norm(n).split(' | ')[0].split(' - ')[0].strip()

def nome_marca(n):
    return re.split(r' \| | - ', str(n).strip())[0].strip()

dados = json.load(open('data/parceiros.json'))
grupos = {}
for r in dados:
    g = grupos.setdefault(marca(r[0]), {'nome': nome_marca(r[0]), 'un': 0, 'cid': set()})
    g['un'] += 1; g['cid'].add(r[1])
usados = set(); linhas = []
for k, g in sorted(grupos.items(), key=lambda x: x[1]['nome'].lower()):
    while True:
        pin = ''.join(secrets.choice(ALFA) for _ in range(6))
        if pin not in usados: usados.add(pin); break
    linhas.append([g['nome'], pin, 'sim', g['un'], ', '.join(sorted(g['cid']))])
with open(sys.argv[1], 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f); w.writerow(['Parceiro', 'Código de acesso', 'Ativo', 'Unidades', 'Cidades']); w.writerows(linhas)
print(len(linhas), 'parceiros (marcas) com código de acesso,', len(dados), 'unidades')
