# UX-AGU-MOBILE-003 — implementação candidata (01/12/2026)
Base b74ba990436c08ba10b298b8c0eaf696d6c996c0. Issue #119, comentário 7222554695 (MOB-04–06). PR #122 PUB-012 e HOM-002 consultados: MOBILE-002 publicado, aceite funcional declarado 18/18; evidência física documental não certificada.
- MOB-04: contadores Home compactados por CSS mobile, textos e valores preservados.
- MOB-05: rótulos de sessão, validação de cartões do integrado, origem de notas e referência contextual apenas na apresentação. Códigos desconhecidos mantidos literalmente; nenhum status novo nem promoção jurídica.
- MOB-06: reduzir espaçamentos de caixas e campos, preservar fontes legíveis, alvos de toque, ações, ressalvas e ordem DOM no Integrado/Caderno contextual/Para meu caderno.
- CSS separado; interface-agu.css e testes anteriores intactos. Sem alterar motores, dados, gabaritos, IDs, agenda ou backup.
- Novo teste 7 larguras, baseline CSS 390, seis scans por perfil e rechecagem estrita, 200%, medidas, foco, estado persistido, capturas. Baseline compara CSS, não pretende reconstruir a apresentação anterior dos rótulos.
Gate pendente: CI integral do HEAD exato, confirmação da métrica em 390 e capturas pareadas, zero inconclusivos, inspeção real, escopo/base e regressões cumulativas. Não considerar a implementação certificada nem publicar antes dos gates. Sem teste Android/TalkBack físico nesta execução.
