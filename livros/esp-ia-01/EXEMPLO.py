"""Regressão elementar com dados fictícios; Python padrão, sem API ou GPU."""
import json
train = [(0, 1), (1, 3), (2, 5), (3, 7)]
w = b = 0.0
for _ in range(1000):
    residual = [(w*x+b-y, x) for x,y in train]
    dw = 2*sum(e*x for e,x in residual)/len(train)
    db = 2*sum(e for e,x in residual)/len(train)
    w, b = w-0.05*dw, b-0.05*db
# Simula a entrega de parâmetros, não um modelo completo ou licença.
print(json.dumps({'w':w,'b':b,'prediction_for_4':w*4+b}))
assert abs(w*4+b-9)<0.001
# A entrada muda a previsão; não altera os parâmetros.
before = (w,b)
_ = w*6+b
assert before == (w,b)
# Exemplo numérico da seção 4.
tp, fp, fn, tn = 18,18,2,962
assert (tp+tn)/(tp+fp+fn+tn)==0.98
assert tp/(tp+fn)==0.9 and tp/(tp+fp)==0.5
