# Gabaritos e comentários — ESP-IA-001 v0.2
Material candidato, revisão independente pendente.

## Questões

**ESP-IA-01-Q01 — C**. Prever uma grandeza numérica, como duração em horas, caracteriza regressão. Um código numérico que representa uma categoria continua sendo classificação; a arquitetura não determina a tarefa.

Fundamento: T1, T2; técnica: distinção de institutos técnicos; dificuldade editorial: média. Erro possível: conceito/aplicação.

**ESP-IA-01-Q02 — C**. A unidade de análise é o sistema: as regras integram o fluxo sem precisar ser treinadas.

Fundamento: T1; técnica: distinção de níveis; dificuldade editorial: média. Erro possível: conceito/aplicação.

**ESP-IA-01-Q03 — E**. Exemplos podem modificar o condicionamento sem atualizar parâmetros. Correção: o ganho não comprova treinamento; é preciso identificar o método e componentes ajustados.

Fundamento: T6; técnica: inferência causal indevida; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q04 — E**. O próprio texto fornece o alvo. Correção: auto-supervisão permite obter o alvo dos dados sem rótulo manual por exemplo.

Fundamento: T4, T6; técnica: supressão de distinção; dificuldade editorial: média. Erro possível: conceito/aplicação.

**ESP-IA-01-Q05 — E**. A composição de funções afins permanece afim. Correção: o empilhamento afim isolado não cria não linearidade.

Fundamento: T2; técnica: condição necessária; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q06 — C**. A recompensa representa um objetivo formal; o comportamento ótimo para esse sinal pode não realizar a finalidade.

Fundamento: T5; técnica: microcaso e finalidade; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q07 — C**. A máscara causal exclui posições futuras; não se confunde com treinamento supervisionado ou licença.

Fundamento: T4; técnica: condição arquitetural; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q08 — C**. Processar ou alinhar modalidades não pressupõe geração; CLIP exemplifica a distinção.

Fundamento: T8; técnica: limite de categoria; dificuldade editorial: média. Erro possível: conceito/aplicação.

**ESP-IA-01-Q09 — C**. Recall=18/20; precisão=18/(18+18). A acurácia é (18+962)/1000 = 98%.

Fundamento: T1, T3; técnica: aplicação quantitativa; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q10 — E**. Determinismo não garante verdade. Correção: seleção determinística elimina uma fonte de aleatoriedade, não erros factuais.

Fundamento: T4, T6; técnica: conclusão indevida; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q11 — E**. A seleção passa a depender do teste. Correção: usar validação para escolha e reservar teste independente; se contaminado, constituir novo teste.

Fundamento: T3, T6; técnica: requisito de avaliação; dificuldade editorial: alta. Erro possível: conceito/aplicação.

**ESP-IA-01-Q12 — E**. Autorização contratual não basta para demonstrar finalidade/adequação ou fundamento. Correção: avaliar operação concreta e regime legal, arts. 6º e 23, e compartilhamento aplicável.

Fundamento: J2; técnica: suficiência indevida; dificuldade editorial: alta. Erro possível: norma/aplicação.

**ESP-IA-01-Q13 — C**. Art. 18, I e II, requer planejamento de necessidade e objeto, sem impor a arquitetura indicada.

Fundamento: J1; técnica: aplicação normativa; dificuldade editorial: alta. Erro possível: norma/aplicação.

**ESP-IA-01-Q14 — C**. O caput exige decisão exclusivamente automatizada com as condições indicadas. Examinar a operação real, inclusive efetividade de eventual intervenção humana.

Fundamento: J2; técnica: requisitos cumulativos; dificuldade editorial: alta. Erro possível: norma/aplicação.

**ESP-IA-01-Q15 — C**. Reutilização pode propagar limitações; a avaliação contextual é recomendação técnica, não garantia universal.

Fundamento: T7, T3; técnica: consequência e aplicação; dificuldade editorial: média. Erro possível: conceito/aplicação.

**ESP-IA-01-Q16 — E**. Os incisos exigem esses elementos. Correção: caracterizar a prestação e fornecimento, sem confundir com obrigação universal de divulgar código ou pesos.

Fundamento: J1; técnica: exceção inventada; dificuldade editorial: alta. Erro possível: norma/aplicação.

## Flashcards

**ESP-IA-01-F01** — O que distingue o algoritmo de treinamento do modelo treinado?

O algoritmo é o procedimento de ajuste; o modelo é a estrutura com parâmetros aprendidos.

Fontes: T1, T2.

**ESP-IA-01-F02** — Que evidência pedir para distinguir configuração de prompt de treinamento?

Identificação dos componentes treináveis, atualização realizada e artefatos ou registros correspondentes.

Fontes: T6.

**ESP-IA-01-F03** — Como distinguir regressão de classificação pelo resultado?

Regressão estima grandeza numérica; classificação prevê classes ou seus escores, ainda que codificadas por números.

Fontes: T1.

**ESP-IA-01-F04** — Por que agrupar textos por similaridade não basta para identificar categorias jurídicas?

Os grupos dependem da representação e da métrica; precisam de interpretação e validação de domínio para receber significado jurídico.

Fontes: T1.

**ESP-IA-01-F05** — De onde vem o alvo no treinamento auto-supervisionado de próximo token?

Da própria sequência: o token seguinte é o alvo da previsão.

Fontes: T6.

**ESP-IA-01-F06** — Em reforço, o que é uma política?

Estratégia de seleção de ações a partir das informações observadas pelo agente.

Fontes: T5.

**ESP-IA-01-F07** — Por que otimizar recompensa pode falhar diante da finalidade real?

A recompensa é uma proxy; pode incentivar comportamentos que atingem a métrica sem realizar o objetivo.

Fontes: T5.

**ESP-IA-01-F08** — Qual a diferença entre retropropagação e otimizador?

Retropropagação calcula gradientes; o otimizador usa esses gradientes e sua regra de atualização para ajustar parâmetros.

Fontes: T2.

**ESP-IA-01-F09** — Que função desempenham os values no mecanismo de atenção?

São as representações combinadas segundo pesos obtidos a partir de queries e keys.

Fontes: T4.

**ESP-IA-01-F10** — O que significa a probabilidade do próximo token num LLM autoregressivo?

Probabilidade de continuação condicionada ao contexto, não certeza factual ou jurídica.

Fontes: T6.

**ESP-IA-01-F11** — Por que foundation model não é sinônimo de LLM?

É categoria de modelos amplamente treinados e adaptáveis; inclui modelos de outras modalidades.

Fontes: T7.

**ESP-IA-01-F12** — O que o CLIP ilustra sobre multimodalidade?

Alinhamento de representações de imagem e texto, sem exigir geração de imagens.

Fontes: T8.

**ESP-IA-01-F13** — Qual métrica mede a fração dos casos urgentes reais que foram detectados?

Recall (sensibilidade): verdadeiros positivos divididos pelos positivos reais.

Fontes: T1, T3.

**ESP-IA-01-F14** — Para que separar validação e teste final?

Validação orienta escolhas; teste reservado estima desempenho sem servir à seleção.

Fontes: T3.

**ESP-IA-01-F15** — Lei 14.133, art. 18: o que fundamenta a definição do objeto de IA?

A necessidade pública demonstrada no planejamento; a arquitetura deve atender a essa necessidade.

Fontes: J1.

**ESP-IA-01-F16** — LGPD, art. 20: quais condições centrais acionam o direito de pedir revisão?

Decisão baseada unicamente em tratamento automatizado de dados pessoais que afete interesses do titular.

Fontes: J2.

**ESP-IA-01-F17** — Por que uma autorização em contrato não basta para reutilizar dados pessoais no treino?

É preciso avaliar fundamento legal, finalidade, adequação e regime de compartilhamento aplicável.

Fontes: J2.
