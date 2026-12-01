# ACERVO-002 — preparação PEN-03, sem ativação

A revisão cega dos 24 recursos foi congelada antes da leitura dos gabaritos, pareceres e ZIPs originais. Foram aprovadas no recorte jurídico 12 questões e 8 flashcards. Q012, Q013, F009 e F010 permanecem fora dos dados de treino: o inteiro teor textual da ADPF 779 foi consultado, mas não foi possível recuperar de modo suficiente os andamentos posteriores.

Os dois ZIPs de origem e os 16 membros cobertos pelos manifestos tiveram hashes e tamanhos confirmados. Os 24 objetos revisados correspondem aos hashes do kit cego. Nenhum gabarito mudou. Os oito incrementos de versão da candidata 0.2 foram preservados.

O revisor é ChatGPT/Codex em sessão distinta da geração, com respostas próprias, consulta de fontes oficiais e refutações registradas antes do confronto. A evidência é de independência efetiva do procedimento; não se afirma revisão humana, modelo diferente ou hardware diferente. O SHA-256 do parecer cego é `c36b51530289ea04f4b709b60c7acda7d58cf1e3990248b598b0cc14da3c4711`.

`revisao-publica.json` contém o parecer dos 20 elegíveis, com versão, hash do objeto de origem, fontes, refutação e limites. O parecer integral e a trilha cega são entregues separadamente ao proprietário. Não há dados de aprendizagem nesses arquivos.

## Preparação técnica

Os dois datasets contêm exclusivamente os 20 elegíveis. Esta proposta não os adiciona aos scripts da entrada pública. O patch `adaptacao-pen03.patch` prepara o carregamento, a disciplina PEN, o baralho PEN-03, o título, as referências de cartões e o contador de acervo. Ele preserva o restante do arquivo de revisão, incluindo avaliação, intervalos, armazenamento e backup. Não cria artigo do leitor nem capítulo inexistente.

O teste aplica o patch em diretório temporário, confere os hashes antes/depois e executa a jornada sobre essa cópia. A restituição literal dos três arquivos também é verificada. Os arquivos atuais de produção, as fixtures e os reversores históricos permanecem intactos. Testar o preview não ativa recursos na produção.

```sh
node tests/acervo002-validacao.cjs
node tests/acervo002-browser.cjs
```

O segundo comando requer Playwright, axe-core e Chromium, conforme a infraestrutura de testes existente. O workflow próprio instala essas dependências e publica evidências da cópia de teste. Resultado de CI deve ser vinculado ao HEAD exato; um resultado inconclusivo não autoriza promoção.

## Base, concorrência e ativação pendente

Base do Quiz: `035f13392521cb2fd29db1cd3aa2e02a541b4cbf`. Base da auditoria: `09a21f837a40adfd497ecb0e54155a4f5cdf4e79`; checkpoint AUD03-046 e fonte NORM-PEN-003 consultados. O corte histórico da auditoria continua 04/11/2026; a conferência editorial desta revisão é 01/12/2026.

Foram examinados os acervos textuais de main e dos HEADs das PRs #87, #134, #135, #138, #139 e #144. Não foi detectada duplicata impeditiva no recorte. Q153/2015, cuja hipótese trata de possibilidade de fuga na legítima defesa, continua como registro histórico, sem edição ou promoção. O confronto não é garantia semântica universal de todos os PDFs e branches.

As frentes de livros, Trabalho, SRS e Mobile conservam seus próprios estados. Antes de aplicar o patch, reconfirmar main e HEADs concorrentes e resolver eventuais conflitos de catálogo/carregamento. A ativação exige gates próprios sobre o produto resultante; o CI desta preparação não substitui CI após ativação.

Não realizar merge, aplicar o patch em produção ou publicar pendentes por consequência automática desta revisão. Não alterar auditoria, Caderno, motores ou aprendizagem. ACERVO-003 permanece fora do escopo.
