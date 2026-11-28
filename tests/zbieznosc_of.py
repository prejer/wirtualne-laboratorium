#!/usr/bin/env python3
"""Sprawdza, czy teksty w zadaniach nie powtarzają dosłownie fragmentów oryginalnych arkuszy OF.

Arkusze (PDF Komitetu Głównego) NIE trafiają do repozytorium — podaj folder, w którym je trzymasz:
    python3 tests/zbieznosc_of.py /ścieżka/do/pdf [n]
Plik zadania zadania/ofNN-*.js porównywany jest z każdym PDF-em, którego nazwa zawiera "ofNN-".
Wypisuje każdy ciąg co najmniej n kolejnych słów (domyślnie 5), który występuje w obu tekstach.
Zbieżności w nazwach przyrządów i we wzorach są naturalne; zdania polecenia i opisy przeredaguj.
Wymaga: pdftotext (poppler-utils)."""
import re, sys, glob, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def words(t):
    t = re.sub(r"\\[a-zA-Z]+|[$\\{}^_]", " ", t).lower()
    return re.findall(r"[a-ząćęłńóśźż0-9]+", t)


def grams(w, n):
    return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)}


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    folder, N = pathlib.Path(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 5
    total = 0
    for f in sorted(glob.glob(str(ROOT / "zadania" / "of*.js"))):
        nr = re.match(r"of(\d+)-", pathlib.Path(f).name).group(1)
        pdfs = [p for p in folder.glob("*.pdf") if f"of{nr}-" in p.name]
        if not pdfs:
            print(f"OF{nr}: brak PDF-u w {folder}"); continue
        src = " ".join(subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True, text=True).stdout for p in pdfs)
        sg = grams(words(src), N)
        js = open(f, encoding="utf-8").read()
        txt = " || ".join(a or b for a, b in re.findall(r'"((?:[^"\\]|\\.){15,})"|`([^`]{15,})`', js))
        tw, hits, i = words(txt), [], 0
        while i <= len(tw) - N:
            if tuple(tw[i:i + N]) in sg:
                j = i + N
                while j < len(tw) and tuple(tw[j - N + 1:j + 1]) in sg:
                    j += 1
                hits.append(" ".join(tw[i:j])); i = j
            else:
                i += 1
        total += len(hits)
        print(f"OF{nr}: {len(hits)} zbieżności (≥{N} słów)")
        for h in sorted(hits, key=len, reverse=True):
            print("   ", h)
    print(f"Razem: {total}")


if __name__ == "__main__":
    main()
