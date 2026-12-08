#!/usr/bin/env python3
"""Spellingcontrole van alle Afrikaanse tekst in bron/data.json.

Gebruik:
  pip install spylls
  git clone --depth 1 --filter=blob:none --sparse https://github.com/LibreOffice/dictionaries lo
  (cd lo && git sparse-checkout set af_ZA)
  python3 bron/tools/spelling.py lo/af_ZA/af_ZA            # rapport van onbekende woorden
  python3 bron/tools/spelling.py lo/af_ZA/af_ZA --json x.json

Het woordenboek (LibreOffice/Translate.org.za, LGPL) is een filter, geen scheidsrechter:
het is ouder dan de AWS van 2017 en kent veel samenstellingen, leenwoorden en namen niet.
Woorden die zijn nagezocht (DSAE, WAT, VivA) en goed bleken, staan in spelling_ok.txt.
Alleen de juiste antwoorden van meerkeuzevragen worden gecontroleerd: foute opties zijn met opzet fout.
"""
import json, os, re, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data.json')
OK = os.path.join(HERE, 'spelling_ok.txt')


def texts(d):
    """Geeft (bron, Afrikaanse tekst) voor alles wat de site als Afrikaans toont."""
    for c in d['cards']:
        yield f"kaart {c['id']}", c['af']
        if c.get('voorbeeld'): yield f"kaart {c['id']} (voorbeeld)", c['voorbeeld']
    for g in d['dlgd']:
        for l in g['lines']: yield f"dialoog {g['title']}", l['af']
    X = d['extd']
    for b in X['BS']: yield 'zinnen bouwen', ' '.join(b['af'])
    for s in X['SL']: yield 'spreektaal', s['af']
    for q in X['NIE']: yield 'ontkenning', q['opts'][q['a']]
    for w in X['WA']:
        for m in w['messages']: yield f"chat {w['contact']}", m['t']
        for c in w['choices']:
            if c.get('ok'): yield f"chat {w['contact']} (antwoord)", c['t']
        if w.get('follow'): yield f"chat {w['contact']}", w['follow']['t']
    for m in X['MENU']:
        for it in m['items']: yield f"menu {m['title']}", it[0]
        yield f"menu {m['title']} (antwoord)", m['opts'][m['a']]
    for r in X['REIS']: yield 'reis', r['af']
    for z in X['ZA']:
        yield 'weetje ZA', z['fact']
        for w in z['words']: yield 'weetje ZA', w['af']
    for k in X['KLANK']:
        for e in k['ex']: yield f"klank {k['k']}", e[0]
    for o in X['OMZ']: yield 'omzetter', o['af']
    V = d['vvd']
    for v in V['VV']:
        yield f"valse vriend {v['af']}", v['af']
        yield f"valse vriend {v['af']}", v['ex'][0]
    for s in V['ST']:
        yield f"verhaal {s['id']}", s['t']
        for p in s['s']: yield f"verhaal {s['id']}", p if isinstance(p, str) else p[0]
        for w in s.get('g', {}): yield f"verhaal {s['id']} (woordenlijst)", w
    for w in V['G0']: yield 'basiswoorden', w
    for l in d['lesd']:
        for e in l['ex']: yield f"les {l['id']}", e if isinstance(e, str) else e[0]
        for q in l['q']: yield f"les {l['id']} (antwoord)", q[1][q[2]]
    for t in d['picd']['themes']: yield 'plaatjes', t['af']
    for it in d['picd']['items']: yield f"plaatje {it[0]}", it[0]
    for s in d['szd']:
        yield f"seizoen {s['id']}", s['t']
        for w in s['w']:
            yield f"seizoen {s['id']}", w[0]
            if len(w) > 2: yield f"seizoen {s['id']}", w[2]


WORD = re.compile(r"[A-Za-zÀ-ÿŉ'’-]+")


def words(t):
    t = t.replace('’', "'").replace('ŉ', "'n")
    for w in WORD.findall(t):
        w = w.strip("'-")
        if not w or w.lower() == 'n' or len(w) < 2: continue
        yield w


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    from spylls.hunspell import Dictionary
    dic = Dictionary.from_files(sys.argv[1])
    ok = set()
    if os.path.exists(OK):
        for l in open(OK, encoding='utf-8'):
            l = l.split('#')[0].strip()
            if l: ok.add(l.lower())
    d = json.load(open(DATA, encoding='utf-8'))
    seen, where, cache = defaultdict(int), defaultdict(list), {}

    def known(w):
        if w in cache: return cache[w]
        r = w.lower() in ok or dic.lookup(w) or dic.lookup(w.lower()) or dic.lookup(w.capitalize())
        # samenstellingen met koppelteken: elk deel apart
        if not r and '-' in w: r = all(known(p) for p in w.split('-') if p)
        cache[w] = r
        return r

    n = 0
    for src, t in texts(d):
        for w in words(t):
            n += 1
            if not known(w):
                k = w.lower(); seen[k] += 1
                if len(where[k]) < 3: where[k].append((src, t))
    bad = sorted(seen, key=lambda k: (-seen[k], k))
    if '--json' in sys.argv:
        json.dump({k: {'n': seen[k], 'waar': where[k]} for k in bad}, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
    print(f'{n} woorden gecontroleerd, {len(bad)} verschillende onbekend')
    for k in bad: print(f'{seen[k]:4}  {k:22} {where[k][0][0]}: {where[k][0][1][:80]}')


if __name__ == '__main__':
    main()
