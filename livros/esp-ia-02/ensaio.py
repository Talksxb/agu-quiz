"""Classificador mínimo determinístico; Python 3, nenhum módulo externo."""
from hashlib import sha256
import json

WEIGHTS = {
    "embedding": [[0, 0], [2, 0], [0, 2]],
    "linear": [[1, 0], [0, 1]],
    "bias": [0, 0],
}
ANCHOR = {"prazo": 1, "consulta": 2}
CLASSES = ("urgente", "comum")

def identities(obj):
    encoded = json.dumps(obj, sort_keys=True, separators=(",", ":")).encode()
    return sha256(encoded).hexdigest()

def classify(text, vocabulary, labels, weights):
    ids = [vocabulary.get(t, 0) for t in text.casefold().split()]
    if not ids:
        return [], None, "abster"
    emb = weights["embedding"]
    vec = [sum(emb[i][j] for i in ids) for j in range(len(emb[0]))]
    scores = [
        sum(w * x for w, x in zip(row, vec, strict=True)) + bias
        for row, bias in zip(weights["linear"], weights["bias"], strict=True)
    ]
    index = scores.index(max(scores))
    status = "abster" if scores.count(scores[index]) > 1 else labels[index]
    return ids, scores, status

def shared_groups(train, test):
    return sorted({r["event"] for r in train} & {r["event"] for r in test})

def missing_for_this_resume_example(bundle):
    return sorted({
        "weights", "optimizer_state", "scheduler_state", "step",
        "rng_state", "data_cursor", "data_revision", "runtime_revision",
    } - set(bundle))

if __name__ == "__main__":
    digest = identities(WEIGHTS)
    expected = classify("prazo", ANCHOR, CLASSES, WEIGHTS)
    changed = classify("prazo", {"prazo": 2, "consulta": 1}, CLASSES, WEIGHTS)
    reordered = classify("prazo", ANCHOR, CLASSES[::-1], WEIGHTS)
    assert digest == identities(WEIGHTS)
    assert expected == ([1], [2, 0], "urgente")
    assert changed == ([2], [0, 2], "comum")
    assert reordered == ([1], [2, 0], "comum")
    assert classify("ignorado", ANCHOR, CLASSES, WEIGHTS)[2] == "abster"
    assert classify("", ANCHOR, CLASSES, WEIGHTS) == ([], None, "abster")
    assert shared_groups([{"event": "A", "file": "x"}], [{"event": "A", "file": "y"}]) == ["A"]
    assert shared_groups([{"event": "A", "file": "x"}], [{"event": "B", "file": "y"}]) == []
    missing = missing_for_this_resume_example({"weights": WEIGHTS})
    assert len(missing) == 7 and "optimizer_state" in missing
    print("ESP_IA_002_LAB_OK", "pesos", digest, "mesmo_hash", expected, changed, reordered)
    print("separação_por_grupo=ok; pacote_serving_não_atesta_resume:", ", ".join(missing))
