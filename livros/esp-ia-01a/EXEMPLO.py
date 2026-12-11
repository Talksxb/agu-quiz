"""ESP-IA-01A: simulação didática, sem modelo real, rede ou dependências."""
from dataclasses import dataclass

DOCS = tuple((f"D{i}", text) for i, text in enumerate([
    "vigência", "pagamento", "auditoria", "segurança", "rescisão",
    "confidencialidade", "auditoria", "licença"], start=1))

@dataclass
class Budget:
    limit: int
    used: int = 0

    def spend(self):
        if self.used >= self.limit:
            return False
        self.used += 1
        return True

def search_tree(docs, term, budget):
    if not docs:
        return [], True
    if not budget.spend():
        return [], False
    if len(docs) == 1:
        return [docs[0][0]] if term in docs[0][1] else [], True
    middle = len(docs) // 2
    left, lc = search_tree(docs[:middle], term, budget)
    right, rc = search_tree(docs[middle:], term, budget)
    return left + right, lc and rc

# A: busca completa versus parcial; cada nó visita uma vez.
full = Budget(15)
a, complete = search_tree(DOCS, "auditoria", full)
assert a == ["D3", "D7"] and complete and full.used == 15
partial = Budget(5)
b, covered = search_tree(DOCS, "auditoria", partial)
assert not covered and partial.used == 5
print(f"A: completa={a}, visitas={full.used}; parcial={b}, cobertura={covered}")

# B: propostas predeterminadas, não inferência de LLM nem alteração de pesos.
reference = {"prazo_auditoria_dias": 30}
proposals = (60, 30)
accepted = None
for attempt, candidate in enumerate(proposals, 1):
    if candidate == reference["prazo_auditoria_dias"]:
        accepted = candidate
        break
assert accepted == 30 and attempt == 2
print(f"B: prazo aceito={accepted}, tentativas={attempt}; sem treinamento")

# C: métricas de conjuntos distintos, dados sintéticos; gate pré-definido.
baseline = {"accuracy": 0.91, "urgent_recall": 0.97}
candidate = {"accuracy": 0.95, "urgent_recall": 0.88}
accepted_release = (candidate["accuracy"] >= baseline["accuracy"]
                    and candidate["urgent_recall"] >= 0.95)
assert not accepted_release
print(f"C: promoção autorizada={accepted_release}; recall crítico insuficiente")

# Aritmética apresentada no capítulo.
assert sum(3**i for i in range(5)) == 121
single = 3000*2/1_000_000 + 500*8/1_000_000
assert abs(single - 0.01) < 1e-12
assert abs(12*single + 0.03 - 0.15) < 1e-12
print("ESP_IA_01A_EXEMPLO_OK")
