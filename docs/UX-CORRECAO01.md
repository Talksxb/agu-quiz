# UX CORE | Praticar: correção que ensina

Continuidade focal do UX CORE, sem novo produto, tela, cadastro ou telemetria. Piloto: recurso e revisão de sanção no processo administrativo federal.

- **Antes:** em Chromium emulado a 390 px, após confirmar uma escolha, o foco voltava a `BODY`, e o início da correção ficava acima da área visível.
- **Depois:** o resultado recebe foco e o fato decisivo fica visível na mesma tela, sem nova ação. A justificativa usa a alternativa escolhida; no acerto, oferece um contraste do mesmo item. O comentário completo e a variação já aprovada continuam disponíveis em seções recolhidas, e a fonte oficial fica a um toque.
- **Escopo:** apenas AUT240-ADM-001, reutilizando o material já revisado. O item, suas fontes, as chaves, as tentativas, o banco, os baralhos e o agendamento não são alterados. Outros itens conservam o fluxo anterior. Não incluir caso novo sem revisão e autorização próprias.
- **Validação:** teste em 320/390/430/1280 px; confirmação por teclado, uso por toque em tela emulada, foco e leitura, ausência de vazamento antecipado na interface e persistência após recarga. Axe é uma verificação adicional, não certificação nem teste em Android físico.
- **Próximo critério pedagógico:** após o estudo, usar um caso inédito passados alguns dias. Julgar conclusão e fundamento separadamente, sem inferir ganhos de retenção com base na navegação. Só ampliar para Civil e Processo Civil após colher evidência útil do piloto.

Referência técnica: `tests/ux-correcao01-browser.cjs`.
