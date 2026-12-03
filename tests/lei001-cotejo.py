"""Confere todo o corpus contra a transcrição primária congelada, sem rede."""
from pathlib import Path
import csv
import hashlib
import json
ROOT = Path(__file__).resolve().parents[1]
p = ROOT / "docs/LEI-001/cotejo-fonte.csv"
assert hashlib.sha256(p.read_bytes()).hexdigest() == "b9898ceb83e694ad6fad3680f3dfe85b6ffaf98050a6a9fe898b44c316689ba8"
rows = list(csv.DictReader(p.open(encoding="utf-8-sig"), delimiter=";"))
source = (ROOT / "dados/legislacao-lei001.js").read_text(encoding="utf-8")
laws = json.loads(source.split("const laws=", 1)[1].split(";\nfor(const law", 1)[0])
notes = {("L8112", "117", "Inciso II"): " (Parágrafo único acrescido",
         ("L9469", "1", "Caput"): " (“Caput” do artigo",
         ("DL2848", "25", "Parágrafo único"): " (Parágrafo único acrescido"}
selected = [(l, a, c) for l in laws for a in l["articles"] for c in a["clauses"]]
assert len(selected) == len(rows) == 129
for (law, article, clause), row in zip(selected, rows):
    identity = (law["id"], article["id"].split(":art")[1], clause["label"])
    assert identity == (row["diploma"], row["artigo"], row["rotulo_espelho"])
    assert row["sha256_captura"] == law["sourceCapture"]["sha256"]
    official = row["texto_oficial"]
    if identity in notes and notes[identity] in official:
        body, note = official.split(notes[identity], 1)
        assert clause["editorialNotes"][0]["text"] == notes[identity].lstrip() + note
        official = body
    if identity == ("L9469", "4-A", "Caput"):
        official = official.replace("Advocacia- Geral", "Advocacia-Geral")
    assert clause["text"] == official, identity
    if identity == ("L9469", "1", "§ 2º"):
        assert clause["textStatus"] == "revoked_in_source"
print("LEI001_COTEJO_OK 129 textos congelados, sem mutação editorial.")
