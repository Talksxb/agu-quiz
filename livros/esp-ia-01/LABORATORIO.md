# Laboratório contratual 01 — Descobrir o objeto antes de contratar
**ID ESP-IA-01-L01 | Fictício | Minuta de estudo, não parecer ou contrato pronto.**

Uma empresa quer automatizar a triagem de suporte em português. A Proposta A classifica mensagens com modelo supervisionado e entrega acesso ao endpoint. B usa API de LLM de terceiro e exemplos em prompt. C oferece ajuste adicional de modelo-base licenciado, sem identificar artefatos entregues. A área comercial descreve todos como “treinamento proprietário”. A qualificação jurídica depende da execução concreta.

| Questão | A | B | C |
|---|---|---|---|
| Objeto | Acesso à classificação | Acesso à geração e workflow | Serviço de ajuste; entrega/licença a definir |
| Cadeia | Fornecedor + hospedagem | Integrador + operador do LLM + hospedagem | Titular da base + treinador + infraestrutura |
| Fluxo | Mensagens para inferência; rótulos se houver treino | Mensagens, instruções e contexto enviados ao modelo | Dataset para treinamento e entradas para avaliação/inferência |
| Ativos preexistentes | Modelo e código do fornecedor | Modelo de terceiro e orquestração | Base, pipeline e ferramentas |
| Resultados | Categorias, relatórios | Texto e configurações | Artefatos treinados, relatório e eventual endpoint |
| Preço possível | Assinatura, volume | Assinatura ou consumo | Marcos de entrega, compute e/ou acesso |
| Dependência | Disponibilidade e exportação de registros | API, versões, condições de terceiro | Direitos da base, compatibilidade e forma de entrega |
| Critério de aceite | Recall por classe e latência | Qualidade do resultado, limites e revisão | Evidência de ajuste, comparação com baseline, entregáveis definidos |
| Direitos a negociar | Acesso, uso das saídas, exportação e restrições de dados | Uso da aplicação e saídas, licenças e termos do modelo de terceiro | Direitos sobre artefatos de ajuste e dependências da licença da base; não presumir cessão |
| Responsabilidades a definir | Qualidade dos rótulos, métricas, disponibilidade e correção | Instruções, revisão das saídas, gestão da API e dados de terceiros | Curadoria, autorização de uso dos dados, execução do treino, documentação, testes e entrega |

## Roteiro de reunião em inglês
- Which part of the system is actually trained, and which is only configured?
- Are customer examples stored, retrieved or used to update trainable parameters?
- Which model and version are used, and who provides them?
- What artifacts will be delivered, and under which rights and dependencies?
- How are training data separated from evaluation data?
- How will urgent-case errors, changes of model version and service exit be handled?

## Cláusulas de estudo: definição do escopo e aceite

**Cliente — Scope and deliverables.** “Supplier shall identify the model and version, the customization method, any third-party dependencies, and the deliverables in the SOW. Supplier shall not represent prompt configuration as parameter training.”

**Tradução:** O fornecedor identificará modelo, versão, método de customização, dependências de terceiros e entregáveis na SOW. Não apresentará configuração de prompt como treinamento de parâmetros. A redação evita ambiguidade; não implica cessão de direitos.

**Fornecedor — Acceptance.** “Acceptance shall be assessed against the agreed test dataset, metrics and operating conditions. Results outside that scope are not warranted unless expressly agreed.”

**Tradução:** O aceite será avaliado pelo conjunto de testes, métricas e condições operacionais acordados. Resultados fora desse escopo não são garantidos salvo acordo expresso. O risco está em teste pouco representativo ou condições restritivas; não se pretende afastar obrigações legais cogentes.

**Equilibrada — Change control and data use.** “The parties shall document any material change to the model version or evaluation procedure. Customer data may be processed only for agreed purposes and in accordance with applicable law; any additional training use requires separate documented authorization and compliance with all applicable legal requirements, including a lawful basis where required.”

**Tradução:** As partes documentarão mudanças materiais de versão ou avaliação. Dados do cliente só serão tratados para finalidades acordadas e conforme a lei; uso adicional para treinamento exige autorização documentada separada e cumprimento de todos os requisitos legais aplicáveis, inclusive base legal quando exigida. Uma autorização contratual não supre por si a base legal para dados pessoais.

Antes da assinatura, anexar matriz de fornecedores, fluxos de dados, versões, métricas, direitos e dependências. Separar pagamento por esforço de treinamento de pagamento por resultado aceito; decidir o que sucede após término. Cláusulas são exemplos fictícios, sujeitas a legislação, jurisdição e revisão específica. Fontes T1–T8, J1/J2. Os modelos contratuais completos ficarão para ESP-IA-04 a 09.
