# Testes do app (simulador do Firebase)

Servem para conferir uma versão **antes de publicar**, sem tocar nos dados reais.
Tudo roda no simulador do Firebase (emulador), no computador ou no GitHub.

## 1. Regras do banco (automático no GitHub)
Toda vez que o `regras-firestore.txt` muda, a automação **Publicar regras do Firestore**
roda primeiro `testes/regras/testar.mjs` (35 casos: cadastro, convite, família, foto,
primeiro login, exclusão de conta). Se algum caso falhar, as regras **não** são publicadas.

No computador (precisa de Node 20+ e Java 11+):
```
cd testes
npm install
npm run regras
```

## 2. Telas no navegador (no computador)
Simula professor, dono e aluno usando o app de verdade contra o simulador:
autocadastro → aprovação → login do aluno, convite do professor, check-in com e sem
internet, graduação, família/dependentes, foto do aluno, excluir a conta, esqueci a
senha, sugestão de ficha ao liberar conta, app abrindo sem internet e uma varredura de
todas as telas em celular pequeno (erro de JavaScript, rolagem lateral, botão sem nome).

```
cd testes && npm install && npm install playwright && npx playwright install chromium
# terminal 1: simulador com o projeto do app
npx firebase emulators:start --only firestore,auth --project tonicao-sul-ilha
# terminal 2: servir a pasta-mãe do repositório em http://127.0.0.1:5500/tonicao-team-app/
cd ../.. && npx http-server -p 5500 -c-1
# terminal 3
cd tonicao-team-app/testes && ./regressao.sh
```
Variáveis opcionais: `CHROME` (caminho de um Chromium), `APP_URL`, `PLAYWRIGHT_MODULE`.
O simulador precisa estar com as regras do repositório: copie `regras-firestore.txt`
para `firestore.rules` e ponha `"firestore":{"rules":"firestore.rules"}` no `firebase.json`.

Os testes de tela apagam e recriam tudo **dentro do simulador**. Nunca rodam no banco real.
