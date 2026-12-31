# Laboratório · Aceite de um pacote portátil
Caso fictício, offline e sem gastos. Arquivos e métricas deste exercício não estimam desempenho de IA real.

## 1. Negocie de trás para frente
O contratante quer (a) continuar operando em ambiente próprio depois da migração; (b) não exige continuar treinando; (c) precisa separar registros críticos sem depender de dados reais enviados ao fornecedor. A fornecedora pode manter seus ativos preexistentes se conseguir conceder direitos suficientes para aquele uso.

| Entrega | Evidência | O que a evidência não resolve |
|---|---|---|
| Pesos e parametrização da arquitetura | Inventário com versão, formato, dtype, shape, hashes e teste de carga | Artefato certo para a tarefa, licença ou desempenho |
| Tokenizador, mapa de classes e regra de decisão | Referências congeladas e casos que testem ID/escore/classe | Cobertura de todos os textos reais |
| Runtime, configuração e procedimento de instalação | Teste isolado com dependências permitidas, limites e tolerâncias | Capacidade ou direito de treinar |
| Uso e manutenção em ambiente próprio | Licença e comprovação da cadeia, escopo, vigência e terceiros habilitados | Que a infraestrutura funcione |
| Avaliação | Separação por atendimento, corte temporal se relevante, amostra reservada e protocolo | Eliminar deriva ou demonstrar ganho futuro |
| Saída | Entregas listadas, janela de migração, exportabilidade e tratamento comprovado dos dados aplicáveis | Cessão automática de ativos excluídos |

## 2. Redação de trabalho (não minuta para envio)
**Objeto funcional / functional deliverable.** “No marco definido no Anexo A, a contratada disponibilizará para operação local a revisão R no ambiente E, pelos procedimentos e dependências do Anexo B. O inventário identificará cada componente, fonte, versão, integridade esperada, permissões de operação e restrições. O pacote não inclui estado de treino, salvo aditamento expresso.”

Comentário: negocie de modo separado o nível de portabilidade e o direito que o viabiliza. Onde a cadeia não permite entregar um componente, resolva como dependência licenciada e testada, alternativa homologável ou mudança explícita de escopo. Cuidado com autorização indireta de subcontratados: defina quem deve conseguir usar os componentes após o fim do contrato.

**Aceite / acceptance.** “A entrega será avaliada por conferência de inventário, teste isolado T e verificação documental dos direitos previstos. Condições, corpus de homologação, tolerâncias e procedimento de correção/novo teste são pré-definidos. A disponibilidade da API e a integridade do arquivo de pesos, isoladamente, não substituem os marcos de portabilidade e aceite.”

Comentário: para contrato público enquadrado na Lei 14.133/2021, conjugue essa estrutura com rito, designação e termo de recebimento pertinentes (J3). Se o objeto for projeto ou serviço técnico especializado abrangido pelo art. 93, inclusive desenvolvimento de software, observe a regra de cessão e a exceção facultativa do § 2º, distinguindo a licença das dependências preexistentes. Não transforme este exemplo de negociação em cláusula que afaste por padrão a cessão legal. Em caso apenas de API, redesenhe os testes para o objeto: continuidade do endpoint, portabilidade dos dados acordados e transição, sem pressupor direito ao pacote offline. Em contrato com dados pessoais, detalhe comunicação, papéis por fluxo, instruções, retenção, segurança e evidência, com análise jurídica específica (J2).

## 3. Ensaio verificável
Execute `python3 -B ensaio.py`. Antes de rodar, preveja: mantendo fixo o hash dos pesos, trocar o mapeamento de `prazo` e `consulta` muda a classificação? Se o JSON de inferência não tem otimizador, pode cumprir a entrega? E se a migração incluísse retomada do treino?

O programa prova apenas propriedades da simulação: troca do tokenizador, troca de rótulos, detecção de colisão entre partições e verificação estrutural de campos de retomada. Campo presente não comprova retomada equivalente; para isso faça teste em ambiente e dados de treino autorizados. O ensaio não carrega modelos externos, não executa código de fornecedor e não usa documentos de produção.
