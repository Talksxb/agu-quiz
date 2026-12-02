# PUB-LIVROS-AMB-001 — Publicação controlada (PR draft)

**Base imutável da proposta:** `8819915fe0e3596d9a2a9027e6b6a2a78f82d9a0`. **Data:** 29/11/2026. **Ramo:** `feature/pub-livros-amb-001-008-controlada-20261129`.

Este commit incorpora **cinco edições públicas candidatas 1.0.1** de capítulos autorais extraídos textualmente da Biblioteca do Projeto AGU; mantém intactos `amb-03` histórico e as edições públicas 1.1 de `amb-06`, `amb-08` e `amb-11`. Não são fontes da auditoria privada. Para evitar republicação de documentos privados, identificadores e links internos foram redigidos no corpo público, com declaração de transformação; os manuscritos originais permanecem no acervo do Projeto.

## Gate jurídico

- STF ADIs 7913, 7916, 7919 e ADC 102: os andamentos oficiais da ADI 7913 e da ADC 102 registram a retirada da pauta virtual antes prevista para 27/11 a 04/12/2026. Em 02/12/2026, não foi comprovada tese final de mérito. Fonte: https://portal.stf.jus.br/processos/listarProcessos.asp?classe=ADI&numeroProcesso=7913
- Em AMB-04: nota adicional sobre ADI 3378 ED, modulação estrita de atos de apuração do valor da compensação (19/07/2000–15/04/2008). Fonte: https://portal.stf.jus.br/processos/detalhe.asp?incidente=2262000
- LC 140/2011 e ADI 4757: não presumir competência fiscalizatória exclusiva a partir da atribuição de licenciar. Fonte: https://portal.stf.jus.br/processos/listarProcessos.asp?classe=ADI&numeroProcesso=4757
- Aprovação editorial individual por edição, conteúdo e hash: **pendente**. Correções jurídicas decorrentes da sessão do STF deverão integrar uma edição posterior ou revisão versionada antes do merge.

## Gates técnicos

- Validar teste `tests/pub-livros-amb-001-validacao.cjs` e regressão do leitor (desktop e 320/390 px, teclado, foco, leitor contínuo/guiado, persistência local).
- Rodar CI na PR e exigir verde do **HEAD exato**; conferir GitHub Pages e leitura HTTP após merge, não antes.
- Preservar legado `agu_livros_reader_v1`, hashes dos quatro JSONs públicos preexistentes e demais registros, incluindo questões e gabaritos históricos.
- `livros/colecoes/ambiental.json` histórico não foi sobrescrito; `ambiental-2026-11.json` é a coleção canônica desambiguada.

## Proveniência dos cinco ingressos

- `amb-001`: LIVRO-AMB-001_FUNDAMENTOS_AMBIENTAIS_v1.0.md; extração de 132081 caracteres, derivado de 132643, 44 seções; IDs AMB-01, AMB-02, AMB-03; nota de consulta e redigitação de proveniência privada.
- `amb-04`: LIVRO-AMB-002.md; extração de 84627 caracteres, derivado de 85626, 22 seções; IDs AMB-04; nota de consulta e redigitação de proveniência privada.
- `amb-05`: LIVRO-AMB-003_AMB-05.md; extração de 72436 caracteres, derivado de 72474, 18 seções; IDs AMB-05; nota de consulta e redigitação de proveniência privada.
- `amb-07`: LIVRO-AMB-005_AMB-07_COMPLETO.md; extração de 72480 caracteres, derivado de 73051, 22 seções; IDs AMB-07; nota de consulta e redigitação de proveniência privada.
- `amb-09-10`: LIVRO-AMB-007_AMB09_AMB10_COMPLETO.md; extração de 87413 caracteres, derivado de 88016, 21 seções; IDs AMB-09, AMB-10; nota de consulta e redigitação de proveniência privada.

**CI verde não substitui revisão jurídica nem aprovação editorial. Não fazer merge automático sem liberar esses gates.**

## Adaptação de CI (29/11/2026)

Para preservar os contratos históricos de outras disciplinas e versões, `livros/catalogo.json` permanece **byte a byte como na main de origem**. A extensão aditiva `livros/catalogo-ambiental-2026-11.json` é carregada pelo Método após ler o catálogo legado. Os testes de proteção de TRAB e CON permanecem inalterados. O HTML da biblioteca lista as novas obras; `metodo-agu.js` resolve seus métodos e seções por meio da extensão com validação de IDs. Esta é uma proposta de PR em rascunho, não uma edição aprovada nem publicada.

## Gate final — reconfirmação de 29/11/2026

- PR #134 HEAD anterior 0a8a277d8b24b3370426ffb4f152ac8b369bac06: workflows de integridade, acessibilidade Chromium e questões concluídos com sucesso. Revalidação obrigatória no novo HEAD após correções puramente editoriais.
- No texto público derivado de AMB-05 e AMB-07, estados antigos de não publicação foram atualizados **somente no front matter das cópias candidatas**, sem modificar o corpo jurídico ou os originais da Biblioteca. Teste específico acrescentado.
- Fontes oficiais confirmadas pontualmente: STF ADI 4757 (arts. 14, §4º, e 17, §3º, LC 140/2011), STF ADI 3378 ED (modulação 19/07/2000–15/04/2008), STF ADIs 7913/7916/7919 + ADC 102 (registro de pauta virtual então consultado; ver correção acima), STJ Tema 1377, Leis 15.190/2025, 15.300/2025 e 15.512/2026. **Revisão pontual**, não auditoria de todo o texto nem certificação integral.
- **Aprovação editorial individual assinada e vinculada ao SHA-256 de entrada:** ainda não identificada; não converter autorização geral de execução em atestado fictício de revisor.
- **Gate de merge:** BLOQUEADO até assinatura editorial rastreável por edição, exame das alterações consideradas juridicamente decisivas e CI do HEAD final. O capítulo pode ser preparado e revisado sem certificação curricular global, mas não pode receber aprovação fictícia.

## Correção jurídica diferencial de 02/12/2026

- `amb-001` §40: Lei 15.512/2026 publicada e vigente em 23/09/2026 (arts. 32 e 35, [Planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15512.htm)), portanto já incidente no corte de 04/11. Separada a vigência, a conferência editorial posterior e a atualização processual superveniente.
- `amb-05` §12 e [F27]: o [AgInt no AREsp 3.020.701/RS](https://scon.stj.jus.br/SCON/GetInteiroTeorDoAcordao?dt_publicacao=27%2F04%2F2026&num_registro=202503075914) não decidiu a dedução de CFEM no mérito. O abatimento é descrito na sentença de origem; o STJ desproveu o agravo interno por ausência de impugnação específica do óbice da Súmula 7/STJ. O capítulo recomenda memória segregada e não presume dedução.
- Congelamento do texto candidato e do método: `docs/PUB-LIVROS-AMB-001_SHA256SUMS`. Integridade técnica não constitui aceite editorial individual; este permanece pendente para os cinco conjuntos de bytes.
