# Processo Civil — Volume III (v0.4)

Candidato à integração. A revisão editorial dos mapas, referências e respostas separadas e a revisão jurídica diferencial se aplicam aos três artefatos exatos. Este registro não certifica a cobertura curricular integral e não demonstra integração, implantação ou publicação.

| Artefato de entrada aprovado | SHA-256 |
|---|---|
| Leitura editorial v0.4 | `d1224ff0d50f8a59d50d5d0f1a24df8446538c0367575fd791bcd29a7e7418ed` |
| Caderno de respostas v0.4 | `2d451dfa498f5efb17eec9d355da7f8f0004a8bd548cc12a8291c782eb89d5e1` |
| Manifesto editorial v0.4, mantido fora da distribuição | `47ccfe88944de71b4422bddb9647b8e7c9409e79f30d310c7dcb8a584f010bda` |

## Projeção técnica

- PC-21, PC-22, PC-23 e PC-28. A fonte do leitor acrescenta apenas cabeçalho do Método e delimitadores de oito seções à edição de leitura, e transpõe cinco destinos de resposta para a rota HTML local e seus fragmentos fixos. Reconstruir a edição desfazendo exclusivamente essa transposição e removendo o invólucro retorna exatamente o SHA acima.
- O JSON leitor, JSON do Método e relatório foram produzidos pelo compilador existente com aprovação ligada ao hash dos insumos. O caderno de respostas é HTML estático a partir do Markdown aprovado (Pandoc, GFM); a transformação acrescenta invólucro acessível, link de retorno, e usa marcadores de fragmento focáveis. Não há respostas nas atividades do Método, nem arquivo do caderno solicitado ao abrir a leitura.
- O suplemento acrescenta uma entrada e não substitui o catálogo anterior. Nenhum documento curricular privado, registro de aluno, flashcard, histórico de outro volume, catálogo de leis ou entrada de Home muda. No leitor, o Método associa as referências à edição carregada; na tela separada de backup, o volume segue o tratamento preexistente para passagem de registro de capítulo desconhecido, sem descartar dados. Ao retornar ao leitor, o contrato por edição volta a validar seu percurso.

## Verificação

- `node tests/pc-volume-3-validacao.cjs`: recompilação fiel, hashes exatos, quatro IDs, doze vínculos de mapa, exclusão do gabarito do fluxo de leitura e do Método.
- `node tests/pc-volume-3-browser.cjs`: 320/390/768/1280, toque emulado e teclado; leitura contínua/guiada, salto com foco, caderno somente por navegação explícita, retorno e percurso, backup e Constitucional. Sem novos serviços.
- Repetir a validação das edições de Ambiental, comparar o HEAD real de CI com a candidata e, se integrada, conferir implantação e HTTP/bytes dos três destinos públicos (leitor, JSON do volume e caderno).
