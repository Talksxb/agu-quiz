# Glossário bilíngue progressivo — ESP-IA-01
Termos novos nesta trilha; não equivalem a inventário de toda a plataforma. Vínculos locais U01–U12 constam em `RECURSOS.json`.

| English | Português e sentido operacional | Pergunta em reunião |
|---|---|---|
| Artificial intelligence | Inteligência artificial: campo de métodos para tarefas cognitivas | What task does the system perform? |
| Machine learning | Aprendizado de máquina: ajuste a partir de dados/experiência | How was the model learned? |
| Learning algorithm | Algoritmo de aprendizado: procedimento de ajuste | Which learning method is used? |
| Architecture | Arquitetura: organização computacional do modelo | What is the architecture? |
| Parameters / weights | Parâmetros: valores internos ajustáveis; pesos são um tipo de parâmetro, assim como os vieses (biases) | Are any parameters updated? |
| Training | Treinamento: processo de ajuste | What does the training deliver? |
| Inference | Inferência: execução para obter uma saída | Is inference hosted or local? |
| Supervised learning | Aprendizado supervisionado com alvos fornecidos | Who validates the labels? |
| Label | Rótulo: alvo associado ao exemplo | How are labels defined? |
| Regression | Regressão: estimação de grandeza numérica (não mero código de categoria) | What variable is predicted? |
| Classification | Classificação: previsão de classe | Which classes are in scope? |
| Recall / precision | Sensibilidade / precisão: TP entre positivos reais / previstos | How is urgent-case recall measured? |
| Unsupervised learning | Aprendizado não supervisionado: procura de estrutura sem rótulo-alvo | How are clusters interpreted? |
| Clustering | Agrupamento de exemplos segundo características | What similarity measure is used? |
| Self-supervised learning | Auto-supervisão: alvo construído a partir do próprio dado | How are training targets generated? |
| Reinforcement learning | Reforço: aprendizado orientado por recompensas | What behavior is rewarded? |
| Policy / reward | Política / recompensa: estratégia de ações / sinal de avaliação | What happens if the reward is gamed? |
| Loss function | Função de perda: medida matemática a otimizar | Does the loss capture critical errors? |
| Gradient / backpropagation | Gradiente / retropropagação: sensibilidade da perda e cálculo através das camadas | Which components receive updates? |
| Neural network | Rede neural: transformações parametrizadas conectadas | How is the network evaluated? |
| Deep learning | Aprendizado profundo: redes com múltiplas etapas de representação | Is a simpler baseline available? |
| Activation function | Função de ativação: transformação que pode introduzir não linearidade | What representation does the layer output? |
| Generalization | Generalização: desempenho em novos exemplos; avaliar em dados não usados para ajuste nem seleção | How is out-of-sample performance assessed? |
| Overfitting | Sobreajuste: aprendizado excessivamente específico aos dados de treino | Is there a held-out test set? |
| Data leakage | Vazamento de informação entre treino e avaliação, entre outros | How do you prevent train-test overlap? |
| Transformer | Família arquitetural baseada em blocos de atenção | Which Transformer variant is used? |
| Self-attention | Autoatenção: combinação de representações da mesma sequência | What attention mask is used? |
| Query / key / value | Consulta / chave / valor: projeções para calcular e aplicar atenção | Does the model process future positions? |
| Token | Unidade de representação de entrada/saída | How is the input tokenized? |
| Context window | Janela de contexto: capacidade de sequência processada, não garantia de uso | What context length is supported and tested? |
| Generative model | Modelo generativo: modela distribuição para gerar amostras | What output modalities are supported? |
| Foundation model | Modelo fundacional treinado amplamente e adaptável a tarefas | Which base model and version? |
| Large language model | Grande modelo de linguagem | Which tasks were actually benchmarked? |
| Autoregressive generation | Geração autorregressiva: continuidade condicionada ao prefixo | How is decoding configured? |
| In-context learning | Adaptação pela informação no contexto sem ajuste implícito de pesos | Does customization persist outside the prompt? |
| Multimodal model | Modelo que processa mais de uma modalidade | Which input and output modalities are supported? |
| Fine-tuning | Ajuste adicional de modelo treinado (detalhes no módulo 03) | What trainable artifact is produced? |
| Acceptance criteria | Critérios de aceite verificáveis | What constitutes acceptance or failure? |

Fontes: T1–T8 e J1/J2, conforme `FONTES.md`. Questões de direitos, normas e responsabilidade serão aprofundadas nos Volumes III e IV.
