#!/bin/bash
# Roda os testes de tela no navegador contra o simulador (veja LEIA-ME.md). Sai com erro se algo falhar.
cd "$(dirname "$0")/navegador" && mkdir -p shots
falhou=0
node ../unidade/datas.mjs || falhou=1
node ../unidade/telefone.mjs || falhou=1
for c in cenario2 cenario5 cenario5b cenario6 cenario3 cenario4 cenario7 cenario8 cenario9 cenario10 cenario11 cenario12 cenario13 cenario14 cenario15 cenario16 cenario17 cenario18 cenario19 cenario20 cenario21 cenario22 cenario23 cenario24; do
  out=$(timeout 240 node $c.mjs 2>&1); echo "$out" | grep -E "^(OK|FALHA)" | cut -c1-140
  echo "$out" | grep -q "^FALHA" && falhou=1
  echo "$out" | grep -q -E "^(OK|FALHA)" || { echo "SEM RESULTADO: $c"; echo "$out" | tail -3; falhou=1; }
done
for p in prof dono aluno; do out=$(timeout 280 node varredura.mjs $p 360 2>&1); echo "$out" | grep -E "telas com aviso|ERROS"; echo "$out" | grep -q "ERROS" && falhou=1; done
echo "RESULTADO: $([ $falhou = 0 ] && echo TUDO OK || echo HOUVE FALHA)"; exit $falhou
