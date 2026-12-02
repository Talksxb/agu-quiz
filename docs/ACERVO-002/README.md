# ACERVO-002 — ativação PEN-03 controlada em branch

A revisão cega dos 24 recursos foi congelada antes da leitura dos gabaritos, pareceres e ZIPs originais. Foram aprovadas no recorte jurídico 12 questões e 8 flashcards. Q012, Q013, F009 e F010 permanecem fora dos dados de treino: o inteiro teor textual da ADPF 779 foi consultado, mas não foi possível recuperar de modo suficiente os andamentos posteriores.

Os dois ZIPs de origem e os 16 membros cobertos pelos manifestos tiveram hashes e tamanhos confirmados. Os 24 objetos revisados correspondem aos hashes do kit cego. Nenhum gabarito mudou. Os oito incrementos de versão da candidata 0.2 foram preservados.

O revisor é ChatGPT/Codex em sessão distinta da geração, com respostas próprias, consulta de fontes oficiais e refutações registradas antes do confronto. A evidência é de independência efetiva do procedimento; não se afirma revisão humana, modelo diferente ou hardware diferente. O SHA-256 do parecer cego é `c36b51530289ea04f4b709b60c7acda7d58cf1e3990248b598b0cc14da3c4711`.

`revisao-publica.json` contém o parecer dos 20 elegíveis, com versão, hash do objeto de origem, fontes, refutação e limites. O parecer integral e a trilha cega são entregues separadamente ao proprietário. Não há dados de aprendizagem nesses arquivos.

## Produto ativado na branch

Os dois datasets contêm exclusivamente os 20 elegíveis. O patch `adaptacao-pen03.patch` foi aplicado na branch da PR #146: adiciona os imports à entrada, a disciplina PEN, o baralho PEN-03, o título, as referências de cartões e o contador de acervo. Seus três destinos são index.html, catalogo-disciplinas.js e revisao-inteligente.js. Os demais trechos do motor, incluindo avaliação, intervalos, armazenamento e backup, permanecem literais. Não cria artigo do leitor nem capítulo inexistente. A main e o Pages não recebem esse lote enquanto não houver integração própria.

O teste exige os hashes do produto já ativado e abre a própria árvore do repositório. Somente o predecessor é reconstruído em diretório temporário por reversão do patch; os hashes antes/depois e a restituição literal dos três arquivos continuam obrigatórios. Os datasets, o parecer público e as fixtures originais têm hashes de origem fixados em acervo002-origem.json. O adaptador acervo002-legado.cjs compõe a reversão com os testes históricos, preservando seus hashes, fixtures e asserções anteriores. As contagens dos testes que abrem o produto atual refletem 72 questões autorais, 74 cartões e 18 baralhos; as projeções históricas conservam seus quantitativos.

```sh
node tests/acervo002-validacao.cjs
node tests/acervo002-browser.cjs
```

O segundo comando requer Playwright, axe-core e Chromium, conforme a infraestrutura de testes existente. O workflow próprio instala essas dependências e conserva evidências da árvore ativada, com HEAD da PR, base e checkout do CI no jornada.json. O navegador testa resolução, feedback, filtros, recuperação voluntária, ocultação sem avaliação, retomada, D+1/D+7, backup e acessibilidade com perfis sintéticos. Resultado de CI deve ser vinculado ao HEAD exato; falha, pendência ou inconclusivo não autoriza promoção. A ampliação por viewport 640x450/DPR2 é emulação visual de 200%, sem alegar zoom nativo ou dispositivo físico.

Após a integração, o job pages-publicado executa a mesma jornada com AGU_TEST_URL=https://talksxb.github.io/agu-quiz/. Nesse modo, o teste exige HTTP 200 e os hashes dos três destinos e dos dois datasets, navega na URL pública em contextos novos e registra source=published-url, URL efetiva e checkout no jornada.json. Não abre dados de aprendizagem reais. O resultado em servidor local não substitui essa conferência publicada.

## Base, concorrência e integração pendente

Base do gate anterior: `035f13392521cb2fd29db1cd3aa2e02a541b4cbf`. Main do Quiz reconferida na ativação: `7ba902ffec2dcd7733936eab8c4725b53753c39f`; seu delta de 213 arquivos fica em fsrs/ e mantém literais os três destinos do patch. Main da auditoria reconferida: `8985b6ded849edb4abd4556e1da6b73464dbbca6`, com avanço trabalhista sem mudança dos documentos PEN pertinentes. O checkpoint AUD03-046 e a fonte NORM-PEN-003 reaproveitados continuam com corte histórico 04/11/2026; a conferência jurídica editorial permanece a de 01/12/2026. Esta ativação técnica não repete a revisão cega ou jurídica.

Foram examinados os acervos textuais de main e dos HEADs das PRs #87, #134, #135, #138, #139 e #144. Não foi detectada duplicata impeditiva no recorte. Q153/2015, cuja hipótese trata de possibilidade de fuga na legítima defesa, continua como registro histórico, sem edição ou promoção. O confronto não é garantia semântica universal de todos os PDFs e branches.

As frentes de livros, Trabalho, SRS e Mobile conservam seus próprios estados. Na retomada foram reconferidas 44 PRs abertas: #135/#139 mantêm os HEADs do gate anterior; #149 acrescenta um workflow; #150 também toca index/revisão, com sobreposição potencial a reconciliar se integrada antes deste lote. A deduplicação dos bytes inalterados e dos snapshots FSRS foi reaproveitada. Não se declara homologação conjunta dessas frentes. O gate usa os checks do produto ativado no novo HEAD, sem substituir esses resultados pelo CI do preview anterior.

Esta execução mantém a PR em rascunho e não realiza merge ou publicação. Preserva os quatro recursos bloqueados, a auditoria, o Caderno, os motores e os dados reais de aprendizagem. ACERVO-003 permanece fora do escopo.
